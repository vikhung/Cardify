import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getWordsByLevel, type JLPTLevel } from "@/lib/jlpt-words";

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

// Deterministic daily word selection: seed by userId + date
function selectDailyWords(userId: string, date: string, level: JLPTLevel) {
  const words = getWordsByLevel(level);
  if (words.length === 0) return [];

  // Simple numeric seed from userId chars + date
  const seed = [...userId, ...date].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const shuffled = [...words];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = (seed * (i + 1) * 2654435761) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 3);
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const today = todayString();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { jlptLevel: true },
  });
  const level = (user?.jlptLevel ?? "N5") as JLPTLevel;

  let dailySession = await prisma.dailyWordSession.findUnique({
    where: { userId_date: { userId, date: today } },
  });

  const words = selectDailyWords(userId, today, level);
  const wordIds = words.map((w) => w.id);

  if (!dailySession) {
    dailySession = await prisma.dailyWordSession.create({
      data: { userId, date: today, level, wordIds: JSON.stringify(wordIds) },
    });
  }

  return NextResponse.json({ words, date: today, level });
}
