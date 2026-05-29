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

// Hardcoded Chinese names — shown regardless of DB content
const ACHIEVEMENT_DISPLAY: Record<string, { name: string; desc: string }> = {
  "streak-3":         { name: "你很火喔！",               desc: "連續學習 3 天，燃起來了！" },
  "streak-7":         { name: "熱情如火！",               desc: "連續 7 天，你根本是學習機器！" },
  "streak-30":        { name: "火山爆發啦！",             desc: "整整一個月沒有停！停不下來了嗎？" },
  "streak-100":       { name: "不滅之火・傳說在人間！",   desc: "100 天！你已經不是人了，是傳說！" },
  "vocab-10":         { name: "剛起步，加油！",           desc: "收集了 10 個單字，萬事起頭難！" },
  "vocab-50":         { name: "詞彙達人上路了！",         desc: "50 個單字！腦袋開始升級中…" },
  "vocab-100":        { name: "哇！腦袋快裝不下了！",     desc: "100 個單字，你的詞彙庫正在膨脹！" },
  "vocab-500":        { name: "你根本是活字典！",         desc: "500 個單字！查字典？不存在的！" },
  "set-complete":     { name: "系列征服者！",             desc: "完成整組系列單字，一網打盡！" },
  "custom-word":      { name: "自創詞彙大師！",           desc: "新增了第一個自訂單字，創意無限！" },
  "session-1":        { name: "萬事起頭難，你做到了！",   desc: "完成第一次學習，勇敢踏出第一步！" },
  "session-10":       { name: "開始上癮了嗎？",           desc: "10 次學習！學習這件事停不下來了！" },
  "session-50":       { name: "學習狂人！停不下來！",     desc: "50 次！你的學習電量從不耗盡！" },
  "session-100":      { name: "一百次！你已超凡入聖！",   desc: "100 次學習！已進入傳說境界！" },
  "session-cards-500":{ name: "卡片剋星！",               desc: "翻閱 500 張卡片，你的手指很忙！" },
  "accuracy-80":      { name: "準頭不錯嘛！",             desc: "80% 正確率！射擊精準，繼續！" },
  "accuracy-100":     { name: "完美！連老師都跪了！",     desc: "100% 全對！這一局無懈可擊！" },
  "perfect-week":     { name: "黃金一週！",               desc: "連續 7 天都 80%+，你真的不得了！" },
  "matching-speed":   { name: "閃電俠上身！",             desc: "30 秒內完成配對！手速超神！" },
  "listening-ace":    { name: "耳朵是開過光的嗎？",       desc: "聽力全對！你的耳朵已進化！" },
  "typing-ace":       { name: "打字機附體！",             desc: "打字 100% 全對！鍵盤都哭了！" },
  "challenge-complete":{ name: "初生之犢不畏虎！",        desc: "完成第一次挑戰，膽子真大！" },
  "bilingual":        { name: "英日雙棲！太厲害了！",     desc: "英文日文都學！你到底有幾顆腦？" },
  "night-owl":        { name: "夜貓子快去睡覺！",         desc: "深夜學習！睡眠？不存在的！" },
  "early-bird":       { name: "太陽都還沒睡醒！",         desc: "早上 6 點前學習！連太陽都佩服！" },
  "level-5":          { name: "你現在有點厲害了！",       desc: "到達等級 5，開始讓人刮目相看！" },
  "level-10":         { name: "開始讓人另眼相看！",       desc: "到達等級 10，你已不是等閒之輩！" },
  "level-25":         { name: "高手過招！",               desc: "等級 25！普通人已追不上你！" },
  "level-50":         { name: "傳說登場！",               desc: "等級 50！你已成為這個世界的傳說！" },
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
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">成就獎章</h1>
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
            <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">{label}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {items.map((a) => {
                const unlocked = unlockedMap.has(a.id);
                const display = ACHIEVEMENT_DISPLAY[a.slug];
                const displayName = display?.name ?? a.nameEn;
                const displayDesc = display?.desc ?? a.descEn;
                return (
                  <div
                    key={a.id}
                    className={`rounded-xl p-4 text-center border ${
                      unlocked
                        ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700"
                        : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-50"
                    }`}
                  >
                    <div className={`text-3xl mb-2 ${!unlocked ? "grayscale" : ""}`}>{a.icon}</div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                      {displayName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {displayDesc}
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
