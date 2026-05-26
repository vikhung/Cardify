import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { calculateNextReview, getXP, type SRSRating } from "@/lib/srs";
import { checkAndGrantAchievements } from "@/lib/achievements";
import { xpToLevel, isSameDay, isYesterday } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  sessionId: z.string(),
  userVocabId: z.string(),
  rating: z.enum(["AGAIN", "HARD", "GOOD", "EASY"]),
  responseTimeMs: z.number().optional(),
  isCorrect: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const { sessionId, userVocabId, rating, responseTimeMs } = parsed.data;

  const [srsRecord, streakData, studySession] = await Promise.all([
    prisma.sRSRecord.findUnique({ where: { userVocabId } }),
    prisma.streakData.findUnique({ where: { userId } }),
    prisma.studySession.findUnique({ where: { id: sessionId } }),
  ]);

  if (!srsRecord || !studySession || studySession.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Calculate next SRS values
  const currentStreak = streakData?.currentStreak ?? 0;
  const next = calculateNextReview(srsRecord, rating as SRSRating);
  const xpEarned = getXP(rating as SRSRating, currentStreak);

  // Update streak
  const now = new Date();
  let newStreak = currentStreak;
  let newLongest = streakData?.longestStreak ?? 0;
  const lastStudy = streakData?.lastStudyDate;

  if (!lastStudy || !isSameDay(lastStudy, now)) {
    if (lastStudy && isYesterday(lastStudy)) {
      newStreak = currentStreak + 1;
    } else if (!lastStudy || !isSameDay(lastStudy, now)) {
      newStreak = 1;
    }
    newLongest = Math.max(newLongest, newStreak);
  }

  const isCorrect = rating === "GOOD" || rating === "EASY";

  // Atomic transaction: update SRS + XP + streak + session + create review
  await prisma.$transaction([
    prisma.sRSRecord.update({
      where: { userVocabId },
      data: {
        easeFactor: next.easeFactor,
        interval: next.interval,
        repetitions: next.repetitions,
        dueDate: next.dueDate,
        lastReviewedAt: now,
        totalReviews: { increment: 1 },
        correctReviews: isCorrect ? { increment: 1 } : undefined,
      },
    }),
    prisma.streakData.upsert({
      where: { userId },
      create: {
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastStudyDate: now,
        totalXP: xpEarned,
        level: xpToLevel(xpEarned),
      },
      update: {
        currentStreak: newStreak,
        longestStreak: newLongest,
        lastStudyDate: now,
        totalXP: { increment: xpEarned },
        level: xpToLevel((streakData?.totalXP ?? 0) + xpEarned),
      },
    }),
    prisma.studySession.update({
      where: { id: sessionId },
      data: {
        cardsStudied: { increment: 1 },
        correctCount: isCorrect ? { increment: 1 } : undefined,
        xpEarned: { increment: xpEarned },
      },
    }),
    prisma.cardReview.create({
      data: {
        sessionId,
        userId,
        userVocabId,
        rating,
        responseTimeMs: responseTimeMs ?? null,
      },
    }),
  ]);

  // Check achievements (outside transaction to avoid blocking)
  const [vocabCount, sessionCount, totalCardsReviewed, newStreak2, studiedLanguages] =
    await Promise.all([
      prisma.userVocabulary.count({ where: { userId } }),
      prisma.studySession.count({ where: { userId, completedAt: { not: null } } }),
      prisma.cardReview.count({ where: { userId } }),
      prisma.streakData.findUnique({ where: { userId } }),
      prisma.userVocabulary
        .findMany({ where: { userId }, select: { language: true }, distinct: ["language"] })
        .then((vs) => vs.map((v) => v.language)),
    ]);

  const newTotalXP = (streakData?.totalXP ?? 0) + xpEarned;
  const unlockedSlugs = await checkAndGrantAchievements({
    userId,
    currentStreak: newStreak2?.currentStreak ?? 1,
    totalXP: newTotalXP,
    vocabCount,
    sessionCount,
    totalCardsReviewed,
    studiedLanguages,
    hour: now.getHours(),
  });

  return NextResponse.json({
    next,
    xpEarned,
    newStreak,
    unlockedAchievements: unlockedSlugs,
  });
}
