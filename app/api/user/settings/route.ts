import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  preferredLang: z.enum(["JA", "EN"]).optional(),
  jlptLevel: z.enum(["N5", "N4", "N3", "N2", "N1"]).optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const data = parsed.data;
  if (!data.preferredLang && !data.jlptLevel)
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(data.preferredLang ? { preferredLang: data.preferredLang } : {}),
      ...(data.jlptLevel ? { jlptLevel: data.jlptLevel } : {}),
    },
    select: { preferredLang: true, jlptLevel: true },
  });

  return NextResponse.json(updated);
}
