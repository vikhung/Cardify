import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkAndGrantAchievements } from "@/lib/achievements";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { slug } = await params;

  const set = await prisma.wordSet.findUnique({
    where: { slug },
    include: { words: { include: { word: true } } },
  });
  if (!set) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existingVocabWordIds = new Set(
    (
      await prisma.userVocabulary.findMany({
        where: { userId, wordId: { not: null } },
        select: { wordId: true },
      })
    ).map((v) => v.wordId!)
  );

  const toAdd = set.words.filter(
    (sw) => !existingVocabWordIds.has(sw.wordId)
  );

  let added = 0;
  for (const sw of toAdd) {
    const vocab = await prisma.userVocabulary.create({
      data: {
        userId,
        wordId: sw.wordId,
        language: sw.word.language,
      },
    });
    await prisma.sRSRecord.create({
      data: { userId, userVocabId: vocab.id },
    });
    added++;
  }

  // Check achievements
  const [vocabCount, streak] = await Promise.all([
    prisma.userVocabulary.count({ where: { userId } }),
    prisma.streakData.findUnique({ where: { userId } }),
  ]);

  if (streak) {
    const studiedLanguages = await prisma.userVocabulary
      .findMany({ where: { userId }, select: { language: true }, distinct: ["language"] })
      .then((vs) => vs.map((v) => v.language));

    await checkAndGrantAchievements({
      userId,
      currentStreak: streak.currentStreak,
      totalXP: streak.totalXP,
      vocabCount,
      sessionCount: 0,
      totalCardsReviewed: 0,
      studiedLanguages,
    });
  }

  return NextResponse.json({ added, total: set.words.length });
}
