import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { xpToLevel, levelToXP } from "@/lib/utils";
import Link from "next/link";
import LanguageSwitcher from "./LanguageSwitcher";

async function getStats(userId: string) {
  const [streak, vocabCount, sessionCount, dueCount, user] = await Promise.all([
    prisma.streakData.findUnique({ where: { userId } }),
    prisma.userVocabulary.count({ where: { userId } }),
    prisma.studySession.count({ where: { userId, completedAt: { not: null } } }),
    prisma.sRSRecord.count({ where: { userId, dueDate: { lte: new Date() } } }),
    prisma.user.findUnique({ where: { id: userId }, select: { preferredLang: true, jlptLevel: true } }),
  ]);

  const totalXP = streak?.totalXP ?? 0;
  const level = xpToLevel(totalXP);
  const currentLevelXP = levelToXP(level);
  const nextLevelXP = levelToXP(level + 1);
  const progress =
    nextLevelXP > currentLevelXP
      ? Math.round(((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100)
      : 100;

  return {
    currentStreak: streak?.currentStreak ?? 0,
    longestStreak: streak?.longestStreak ?? 0,
    totalXP,
    level,
    progress,
    nextLevelXP,
    cardsdue: dueCount,
    totalVocab: vocabCount,
    sessionCount,
    preferredLang: user?.preferredLang ?? "JA",
    jlptLevel: user?.jlptLevel ?? "N5",
  };
}

const JLPT_LEVEL_DESC: Record<string, string> = {
  N5: "初學者・基礎日常對話",
  N4: "初級・簡單日常交流",
  N3: "中級・一般話題理解",
  N2: "中高級・接近自然日語",
  N1: "高級・流暢精準表達",
};

const JLPT_COLORS: Record<string, string> = {
  N5: "from-green-500 to-emerald-600",
  N4: "from-blue-500 to-cyan-600",
  N3: "from-yellow-500 to-amber-600",
  N2: "from-orange-500 to-red-500",
  N1: "from-red-600 to-rose-700",
};

export default async function DashboardPage() {
  const session = await auth();
  const stats = await getStats(session!.user!.id!);

  const greeting =
    new Date().getHours() < 12 ? "早安" : new Date().getHours() < 18 ? "午安" : "晚安";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {greeting}，{session?.user?.name ?? "學習者"} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">今天繼續學習吧！</p>
        </div>
        <LanguageSwitcher currentLang={stats.preferredLang} currentJlptLevel={stats.jlptLevel} />
      </div>

      {/* JLPT Level Card (Japanese only) */}
      {stats.preferredLang === "JA" && (
        <div className={`bg-gradient-to-r ${JLPT_COLORS[stats.jlptLevel] ?? JLPT_COLORS.N5} rounded-2xl p-5 text-white shadow-md`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm font-medium">日語能力等級</p>
              <p className="text-4xl font-black mt-1">{stats.jlptLevel}</p>
              <p className="text-white/90 text-sm mt-1">{JLPT_LEVEL_DESC[stats.jlptLevel]}</p>
            </div>
            <div className="text-right">
              <p className="text-white/70 text-xs">闖關升級</p>
              <Link
                href="/level-challenge"
                className="mt-2 inline-block bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                🏅 開始挑戰
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* XP Level Progress */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-center mb-2">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            學習等級 {stats.level}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {stats.totalXP} / {stats.nextLevelXP} XP
          </span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${stats.progress}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          再 {stats.nextLevelXP - stats.totalXP} XP 升到下一等級
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="🔥" value={stats.currentStreak} label="連續學習天數" sub={`最高 ${stats.longestStreak} 天`} />
        <StatCard icon="📚" value={stats.totalVocab} label="我的單字量" sub="個單字" />
        <StatCard icon="⏰" value={stats.cardsdue} label="待複習卡片" sub="張" highlight={stats.cardsdue > 0} />
        <StatCard icon="🎯" value={stats.sessionCount} label="完成學習次數" sub="次" />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.preferredLang === "JA" ? (
          <>
            <QuickAction href="/daily-word" icon="🌟" title="每日單字" desc="今天的 3 個新單字" color="indigo" />
            <QuickAction href="/dialogue" icon="💬" title="對話練習" desc={`${stats.jlptLevel} 日常對話`} color="purple" />
            <QuickAction href="/jlpt-mock" icon="📜" title="認證模擬" desc={`${stats.jlptLevel} 模擬考試`} color="orange" />
          </>
        ) : (
          <>
            <QuickAction href="/study" icon="🎯" title="開始學習" desc={stats.cardsdue > 0 ? `${stats.cardsdue} 張卡片待複習` : "查看所有學習模式"} color="indigo" />
            <QuickAction href="/sets" icon="🗂️" title="系列單字" desc="探索主題單字集" color="purple" />
            <QuickAction href="/challenge" icon="⚔️" title="挑戰模式" desc="測試你的單字極限" color="orange" />
          </>
        )}
      </div>

      {/* Streak reminder */}
      {stats.currentStreak > 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="font-medium text-orange-800 dark:text-orange-300">
              連續學習 {stats.currentStreak} 天！
            </p>
            <p className="text-sm text-orange-600 dark:text-orange-400">
              今天記得學習，保持你的連勝紀錄！
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, value, label, sub, highlight }: {
  icon: string; value: number; label: string; sub: string; highlight?: boolean;
}) {
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border ${highlight ? "border-indigo-300 dark:border-indigo-700" : "border-slate-200 dark:border-slate-700"}`}>
      <span className="text-2xl">{icon}</span>
      <div className="mt-2">
        <span className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400 ml-1">{sub}</span>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  );
}

function QuickAction({ href, icon, title, desc, color }: {
  href: string; icon: string; title: string; desc: string; color: "indigo" | "purple" | "orange";
}) {
  const colors = {
    indigo: "bg-indigo-600 hover:bg-indigo-700 text-white",
    purple: "bg-purple-600 hover:bg-purple-700 text-white",
    orange: "bg-orange-500 hover:bg-orange-600 text-white",
  };
  return (
    <Link href={href} className={`${colors[color]} rounded-xl p-5 flex flex-col gap-2 transition-colors`}>
      <span className="text-3xl">{icon}</span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm opacity-80">{desc}</p>
      </div>
    </Link>
  );
}
