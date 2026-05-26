import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { xpToLevel } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const [streak, vocabCount, sessionCount, dueCount] = await Promise.all([
    prisma.streakData.findUnique({ where: { userId } }),
    prisma.userVocabulary.count({ where: { userId } }),
    prisma.studySession.count({ where: { userId, completedAt: { not: null } } }),
    prisma.sRSRecord.count({
      where: { userId, dueDate: { lte: new Date() } },
    }),
  ]);

  const totalXP = streak?.totalXP ?? 0;

  return NextResponse.json({
    currentStreak: streak?.currentStreak ?? 0,
    longestStreak: streak?.longestStreak ?? 0,
    totalXP,
    level: xpToLevel(totalXP),
    cardsdue: dueCount,
    totalVocab: vocabCount,
    sessionCount,
  });
}
