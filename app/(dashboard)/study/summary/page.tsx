"use client";

import { useSessionStore } from "@/store/sessionStore";
import Link from "next/link";
import { useEffect } from "react";
import confetti from "canvas-confetti";

export default function SummaryPage() {
  const { cards, correctCount, totalXPEarned, mode, unlockedAchievements } =
    useSessionStore();

  const total = cards.length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  useEffect(() => {
    if (accuracy >= 80) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
    }
  }, [accuracy]);

  const modeLabel: Record<string, string> = {
    FLASHCARD: "閃卡翻轉",
    MULTIPLE_CHOICE: "選擇題",
    TYPING: "打字測驗",
    MATCHING: "配對遊戲",
    LISTENING: "聽力模式",
    FILL_BLANK: "填空題",
    CHALLENGE: "挑戰模式",
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <div className="text-6xl mb-3">
          {accuracy === 100 ? "🏆" : accuracy >= 80 ? "🎉" : accuracy >= 50 ? "💪" : "📚"}
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          學習完成！
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {modeLabel[mode] ?? mode}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
              {total}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              複習卡片
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {accuracy}%
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              正確率
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              +{totalXPEarned}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              XP 獲得
            </p>
          </div>
        </div>

        {/* Accuracy bar */}
        <div className="mt-4">
          <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                accuracy >= 80
                  ? "bg-green-500"
                  : accuracy >= 50
                    ? "bg-yellow-500"
                    : "bg-red-500"
              }`}
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>
      </div>

      {unlockedAchievements.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-4">
          <p className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
            🏆 解鎖成就！
          </p>
          <div className="flex gap-2 flex-wrap">
            {unlockedAchievements.map((slug) => (
              <span
                key={slug}
                className="text-sm px-3 py-1 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 rounded-full"
              >
                {slug}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link
          href="/study"
          className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-center transition-colors"
        >
          繼續學習
        </Link>
        <Link
          href="/"
          className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          回首頁
        </Link>
      </div>
    </div>
  );
}
