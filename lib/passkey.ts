import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import type {
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from "@simplewebauthn/server";
import { prisma } from "@/lib/db";

const RP_ID = process.env.WEBAUTHN_RP_ID ?? "localhost";
const RP_NAME = process.env.WEBAUTHN_RP_NAME ?? "Cardify";
const ORIGIN = process.env.WEBAUTHN_ORIGIN ?? "http://localhost:8092";
const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ─── Registration ─────────────────────────────────────────────────────────────

export async function createRegistrationOptions(email: string, name: string) {
  const existingUser = await prisma.user.findUnique({
    where: { email },
    include: { passkeys: true },
  });

  const excludeCredentials = (existingUser?.passkeys ?? []).map((p) => ({
    id: p.credentialId,
    transports: p.transports
      ? (JSON.parse(p.transports) as AuthenticatorTransport[])
      : undefined,
  }));

  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: RP_ID,
    userName: email,
    userDisplayName: name,
    attestationType: "none",
    excludeCredentials,
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
  });

  // Store challenge for verification
  await prisma.webAuthnChallenge.deleteMany({ where: { email } });
  await prisma.webAuthnChallenge.create({
    data: {
      challenge: options.challenge,
      email,
      expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS),
    },
  });

  return options;
}

export async function verifyRegistration(
  email: string,
  name: string,
  response: RegistrationResponseJSON
) {
  const challengeRecord = await prisma.webAuthnChallenge.findFirst({
    where: { email, expiresAt: { gt: new Date() } },
  });
  if (!challengeRecord) throw new Error("Challenge expired or not found");

  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: challengeRecord.challenge,
    expectedOrigin: ORIGIN,
    expectedRPID: RP_ID,
  });

  if (!verification.verified || !verification.registrationInfo) {
    throw new Error("Registration verification failed");
  }

  await prisma.webAuthnChallenge.delete({ where: { id: challengeRecord.id } });

  const { credential, credentialDeviceType, credentialBackedUp } =
    verification.registrationInfo;

  // Create or find user
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: { email, name },
    });
  }

  // Store passkey
  await prisma.passkey.create({
    data: {
      credentialId: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString("base64url"),
      counter: credential.counter,
      deviceType: credentialDeviceType,
      backedUp: credentialBackedUp,
      transports: credential.transports
        ? JSON.stringify(credential.transports)
        : null,
      userId: user.id,
    },
  });

  return user;
}

// ─── Authentication ────────────────────────────────────────────────────────────

export async function createAuthenticationOptions(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { passkeys: true },
  });
  if (!user || user.passkeys.length === 0) {
    throw new Error("No passkeys registered for this account");
  }

  const allowCredentials = user.passkeys.map((p) => ({
    id: p.credentialId,
    transports: p.transports
      ? (JSON.parse(p.transports) as AuthenticatorTransport[])
      : undefined,
  }));

  const options = await generateAuthenticationOptions({
    rpID: RP_ID,
    userVerification: "preferred",
    allowCredentials,
  });

  await prisma.webAuthnChallenge.deleteMany({ where: { email } });
  await prisma.webAuthnChallenge.create({
    data: {
      challenge: options.challenge,
      email,
      userId: user.id,
      expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS),
    },
  });

  return options;
}

export async function verifyAuthentication(
  email: string,
  response: AuthenticationResponseJSON
) {
  const challengeRecord = await prisma.webAuthnChallenge.findFirst({
    where: { email, expiresAt: { gt: new Date() } },
  });
  if (!challengeRecord) throw new Error("Challenge expired or not found");

  const passkey = await prisma.passkey.findUnique({
    where: { credentialId: response.id },
  });
  if (!passkey) throw new Error("Passkey not found");

  const publicKeyBytes = Buffer.from(passkey.publicKey, "base64url");

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challengeRecord.challenge,
    expectedOrigin: ORIGIN,
    expectedRPID: RP_ID,
    credential: {
      id: passkey.credentialId,
      publicKey: new Uint8Array(publicKeyBytes),
      counter: passkey.counter,
      transports: passkey.transports
        ? (JSON.parse(passkey.transports) as AuthenticatorTransport[])
        : undefined,
    },
  });

  if (!verification.verified) throw new Error("Authentication verification failed");

  await prisma.webAuthnChallenge.delete({ where: { id: challengeRecord.id } });

  // Update counter
  await prisma.passkey.update({
    where: { credentialId: passkey.credentialId },
    data: { counter: verification.authenticationInfo.newCounter },
  });

  const user = await prisma.user.findUnique({ where: { id: passkey.userId } });
  if (!user) throw new Error("User not found");

  return user;
}
