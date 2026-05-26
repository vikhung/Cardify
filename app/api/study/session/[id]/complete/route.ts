import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkAndGrantAchievements } from "@/lib/achievements";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { id } = await params;

  const studySession = await prisma.studySession.findUnique({ where: { id } });
  if (!studySession || studySession.userId !== userId)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (studySession.completedAt)
    return NextResponse.json({ ok: true });

  await prisma.studySession.update({
    where: { id },
    data: { completedAt: new Date() },
  });

  const [vocabCount, sessionCount, totalCardsReviewed, streakData, studiedLanguages] =
    await Promise.all([
      prisma.userVocabulary.count({ where: { userId } }),
      prisma.studySession.count({ where: { userId, completedAt: { not: null } } }),
      prisma.cardReview.count({ where: { userId } }),
      prisma.streakData.findUnique({ where: { userId } }),
      prisma.userVocabulary
        .findMany({ where: { userId }, select: { language: true }, distinct: ["language"] })
        .then((vs) => vs.map((v) => v.language)),
    ]);

  const sessionAccuracy =
    studySession.cardsStudied > 0
      ? Math.round((studySession.correctCount / studySession.cardsStudied) * 100)
      : 0;

  const unlockedSlugs = await checkAndGrantAchievements({
    userId,
    currentStreak: streakData?.currentStreak ?? 0,
    totalXP: streakData?.totalXP ?? 0,
    vocabCount,
    sessionCount,
    totalCardsReviewed,
    studiedLanguages,
    sessionAccuracy,
    sessionCardCount: studySession.cardsStudied,
    sessionMode: studySession.mode,
    hour: new Date().getHours(),
  });

  return NextResponse.json({ ok: true, unlockedAchievements: unlockedSlugs });
}
