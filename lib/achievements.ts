import { prisma } from "@/lib/db";

interface AchievementContext {
  userId: string;
  currentStreak: number;
  totalXP: number;
  vocabCount: number;
  sessionCount: number;
  totalCardsReviewed: number;
  language?: string;
  sessionAccuracy?: number;
  sessionCardCount?: number;
  studiedLanguages?: string[];
  sessionMode?: string;
  matchingTimeSeconds?: number;
  hour?: number;
}

export async function checkAndGrantAchievements(
  ctx: AchievementContext
): Promise<string[]> {
  const existing = await prisma.userAchievement.findMany({
    where: { userId: ctx.userId },
    select: { achievementId: true },
  });
  const existingSlugs = new Set(
    (
      await prisma.achievement.findMany({
        where: { id: { in: existing.map((e) => e.achievementId) } },
        select: { slug: true },
      })
    ).map((a) => a.slug)
  );

  const toUnlock: string[] = [];

  function check(slug: string, condition: boolean) {
    if (condition && !existingSlugs.has(slug)) toUnlock.push(slug);
  }

  // Streak
  check("streak-3", ctx.currentStreak >= 3);
  check("streak-7", ctx.currentStreak >= 7);
  check("streak-30", ctx.currentStreak >= 30);
  check("streak-100", ctx.currentStreak >= 100);

  // Vocabulary
  check("vocab-10", ctx.vocabCount >= 10);
  check("vocab-50", ctx.vocabCount >= 50);
  check("vocab-100", ctx.vocabCount >= 100);
  check("vocab-500", ctx.vocabCount >= 500);

  // Sessions
  check("session-1", ctx.sessionCount >= 1);
  check("session-10", ctx.sessionCount >= 10);
  check("session-50", ctx.sessionCount >= 50);
  check("session-100", ctx.sessionCount >= 100);
  check("session-cards-500", ctx.totalCardsReviewed >= 500);

  // Accuracy
  if (ctx.sessionAccuracy !== undefined && ctx.sessionCardCount !== undefined) {
    check("accuracy-80", ctx.sessionAccuracy >= 80);
    check(
      "accuracy-100",
      ctx.sessionAccuracy === 100 && ctx.sessionCardCount >= 10
    );
  }

  // Games
  if (ctx.sessionMode === "MATCHING" && ctx.matchingTimeSeconds !== undefined) {
    check("matching-speed", ctx.matchingTimeSeconds <= 30);
  }
  if (ctx.sessionMode === "LISTENING") {
    check("listening-ace", (ctx.sessionAccuracy ?? 0) === 100);
  }
  if (ctx.sessionMode === "TYPING") {
    check("typing-ace", (ctx.sessionAccuracy ?? 0) === 100);
  }
  if (ctx.sessionMode === "CHALLENGE") {
    check("challenge-complete", ctx.sessionCount >= 1);
  }

  // Special
  const langs = ctx.studiedLanguages ?? [];
  check("bilingual", langs.includes("EN") && langs.includes("JA"));

  const hour = ctx.hour ?? new Date().getHours();
  check("night-owl", hour >= 0 && hour < 4);
  check("early-bird", hour >= 5 && hour < 6);

  // Level milestones
  const level = Math.floor(Math.sqrt(ctx.totalXP / 100)) + 1;
  check("level-5", level >= 5);
  check("level-10", level >= 10);
  check("level-25", level >= 25);
  check("level-50", level >= 50);

  if (toUnlock.length === 0) return [];

  const achievements = await prisma.achievement.findMany({
    where: { slug: { in: toUnlock } },
  });

  const totalXPReward = achievements.reduce((sum, a) => sum + a.xpReward, 0);

  // Grant achievements sequentially (idempotent via upsert)
  for (const a of achievements) {
    await prisma.userAchievement.upsert({
      where: { userId_achievementId: { userId: ctx.userId, achievementId: a.id } },
      create: { userId: ctx.userId, achievementId: a.id, seen: false },
      update: {},
    });
  }

  if (totalXPReward > 0) {
    await prisma.streakData.update({
      where: { userId: ctx.userId },
      data: { totalXP: { increment: totalXPReward } },
    });
  }

  return toUnlock;
}
