import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { xpToLevel, levelToXP } from "@/lib/utils";
import Heatmap from "./Heatmap";

export default async function ProgressPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [streak, sessions, reviewsByDay] = await Promise.all([
    prisma.streakData.findUnique({ where: { userId } }),
    prisma.studySession.findMany({
      where: { userId, completedAt: { not: null } },
      orderBy: { startedAt: "desc" },
      take: 10,
    }),
    prisma.cardReview.groupBy({
      by: ["createdAt"],
      where: { userId },
      _count: { id: true },
    }),
  ]);

  const totalXP = streak?.totalXP ?? 0;
  const level = xpToLevel(totalXP);
  const currentLevelXP = levelToXP(level);
  const nextLevelXP = levelToXP(level + 1);
  const progress = nextLevelXP > currentLevelXP
    ? Math.round(((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100)
    : 100;

  // Build heatmap data (last 52 weeks)
  const heatmapData: Record<string, number> = {};
  for (const r of reviewsByDay) {
    const day = new Date(r.createdAt).toISOString().slice(0, 10);
    heatmapData[day] = (heatmapData[day] ?? 0) + r._count.id;
  }

  const totalReviews = Object.values(heatmapData).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          學習進度
        </h1>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "目前連續天數", value: streak?.currentStreak ?? 0, icon: "🔥", sub: "天" },
          { label: "最高連續紀錄", value: streak?.longestStreak ?? 0, icon: "🏆", sub: "天" },
          { label: "總 XP", value: totalXP, icon: "⭐", sub: "XP" },
          { label: "總複習次數", value: totalReviews, icon: "🃏", sub: "次" },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <span className="text-xl">{s.icon}</span>
            <div className="mt-2">
              <span className="text-2xl font-bold text-slate-800 dark:text-slate-100">{s.value.toLocaleString()}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400 ml-1">{s.sub}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Level progress */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-center mb-2">
          <span className="font-semibold text-slate-700 dark:text-slate-200">等級 {level}</span>
          <span className="text-sm text-slate-500 dark:text-slate-400">{totalXP} / {nextLevelXP} XP</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-slate-400 mt-1">等級 {level + 1} 需要 {nextLevelXP - totalXP} XP</p>
      </div>

      {/* Heatmap */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-4">學習熱力圖（過去 52 週）</h2>
        <Heatmap data={heatmapData} />
      </div>

      {/* Recent sessions */}
      {sessions.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-4">最近學習紀錄</h2>
          <div className="space-y-2">
            {sessions.map((s) => {
              const acc = s.cardsStudied > 0 ? Math.round((s.correctCount / s.cardsStudied) * 100) : 0;
              return (
                <div key={s.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{s.mode}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-2">
                      {new Date(s.startedAt).toLocaleDateString("zh-TW")}
                    </span>
                  </div>
                  <div className="text-right text-sm">
                    <span className="text-slate-600 dark:text-slate-300">{s.cardsStudied} 張</span>
                    <span className={`ml-2 font-medium ${acc >= 80 ? "text-green-600" : acc >= 50 ? "text-yellow-600" : "text-red-600"}`}>
                      {acc}%
                    </span>
                    <span className="ml-2 text-yellow-600">+{s.xpEarned}XP</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
