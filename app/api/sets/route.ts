import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { searchParams } = req.nextUrl;
  const lang = searchParams.get("lang");

  const [sets, userVocabWordIds] = await Promise.all([
    prisma.wordSet.findMany({
      where: lang ? { language: lang } : undefined,
      include: {
        words: { include: { word: true }, orderBy: { position: "asc" } },
      },
      orderBy: { nameEn: "asc" },
    }),
    prisma.userVocabulary
      .findMany({
        where: { userId, wordId: { not: null } },
        select: { wordId: true },
      })
      .then((vs) => new Set(vs.map((v) => v.wordId!))),
  ]);

  const result = sets.map((set) => ({
    ...set,
    totalWords: set.words.length,
    enrolledWords: set.words.filter((w) => userVocabWordIds.has(w.wordId))
      .length,
  }));

  return NextResponse.json(result);
}
