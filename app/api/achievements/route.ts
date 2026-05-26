import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { searchParams } = req.nextUrl;
  const unseenOnly = searchParams.get("unseen") === "true";

  const [allAchievements, userAchievements] = await Promise.all([
    prisma.achievement.findMany({ orderBy: [{ category: "asc" }, { threshold: "asc" }] }),
    prisma.userAchievement.findMany({
      where: { userId, ...(unseenOnly ? { seen: false } : {}) },
      include: { achievement: true },
    }),
  ]);

  if (unseenOnly) {
    // Mark as seen
    const ids = userAchievements.map((ua) => ua.id);
    if (ids.length > 0) {
      await prisma.userAchievement.updateMany({
        where: { id: { in: ids } },
        data: { seen: true },
      });
    }
    return NextResponse.json(userAchievements);
  }

  const unlockedMap = new Map(
    userAchievements.map((ua) => [ua.achievementId, ua])
  );

  const result = allAchievements.map((a) => {
    const ua = unlockedMap.get(a.id);
    return {
      ...a,
      unlocked: !!ua,
      unlockedAt: ua?.unlockedAt ?? null,
      seen: ua?.seen ?? true,
    };
  });

  return NextResponse.json(result);
}
