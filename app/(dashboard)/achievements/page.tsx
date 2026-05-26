import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const CATEGORY_LABELS: Record<string, string> = {
  STREAK: "🔥 連續學習",
  VOCABULARY: "📚 詞彙量",
  STUDY_SESSIONS: "🎯 學習次數",
  ACCURACY: "💎 正確率",
  GAMES: "🎮 遊戲",
  SPECIAL: "⭐ 特殊",
};

export default async function AchievementsPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [allAchievements, userAchievements] = await Promise.all([
    prisma.achievement.findMany({
      orderBy: [{ category: "asc" }, { threshold: "asc" }],
    }),
    prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true, unlockedAt: true },
    }),
  ]);

  const unlockedMap = new Map(userAchievements.map((ua) => [ua.achievementId, ua.unlockedAt]));
  const unlockedCount = userAchievements.length;

  const byCategory = allAchievements.reduce(
    (acc, a) => {
      if (!acc[a.category]) acc[a.category] = [];
      acc[a.category].push(a);
      return acc;
    },
    {} as Record<string, typeof allAchievements>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          成就獎章
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          已解鎖 {unlockedCount}/{allAchievements.length} 個成就
        </p>
        <div className="mt-3 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-yellow-500 rounded-full"
            style={{ width: `${allAchievements.length > 0 ? (unlockedCount / allAchievements.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
        const items = byCategory[cat] ?? [];
        if (items.length === 0) return null;
        return (
          <div key={cat}>
            <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">
              {label}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {items.map((a) => {
                const unlocked = unlockedMap.has(a.id);
                return (
                  <div
                    key={a.id}
                    className={`rounded-xl p-4 text-center border ${
                      unlocked
                        ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700"
                        : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-50"
                    }`}
                  >
                    <div className={`text-3xl mb-2 ${!unlocked ? "grayscale" : ""}`}>
                      {a.icon}
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {a.nameEn}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {a.descEn}
                    </p>
                    {unlocked && (
                      <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2 font-medium">
                        +{a.xpReward} XP
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
