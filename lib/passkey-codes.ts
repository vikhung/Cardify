import crypto from "crypto";

// In-memory one-time codes: after passkey verify, server issues a short-lived
// code that the client uses with NextAuth signIn("passkey-code", { code })
const codes = new Map<string, { userId: string; expiresAt: number }>();

export function issueCode(userId: string): string {
  const code = crypto.randomBytes(32).toString("hex");
  codes.set(code, { userId, expiresAt: Date.now() + 60_000 }); // 60s TTL
  return code;
}

export function redeemCode(code: string): string | null {
  const entry = codes.get(code);
  if (!entry) return null;
  codes.delete(code);
  if (Date.now() > entry.expiresAt) return null;
  return entry.userId;
}
