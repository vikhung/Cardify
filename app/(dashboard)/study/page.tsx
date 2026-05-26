import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function StudyPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const dueCount = await prisma.sRSRecord.count({
    where: { userId, dueDate: { lte: new Date() } },
  });

  const MODES = [
    {
      href: "/study/flashcard",
      icon: "🃏",
      title: "閃卡翻轉",
      desc: "翻轉卡片，按難易程度評分",
      color: "from-indigo-500 to-indigo-600",
    },
    {
      href: "/study/quiz",
      icon: "🎯",
      title: "選擇題",
      desc: "4 選 1，快速測驗",
      color: "from-blue-500 to-blue-600",
    },
    {
      href: "/study/typing",
      icon: "⌨️",
      title: "打字測驗",
      desc: "看定義，打出單字",
      color: "from-purple-500 to-purple-600",
    },
    {
      href: "/study/matching",
      icon: "🔗",
      title: "配對遊戲",
      desc: "拖曳配對，計時挑戰",
      color: "from-green-500 to-green-600",
    },
    {
      href: "/study/listening",
      icon: "👂",
      title: "聽力模式",
      desc: "聽發音，打出單字",
      color: "from-yellow-500 to-orange-500",
    },
    {
      href: "/study/fill-blank",
      icon: "✏️",
      title: "填空題",
      desc: "從例句填入正確單字",
      color: "from-pink-500 to-rose-500",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          開始學習
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          {dueCount > 0
            ? `目前有 ${dueCount} 張卡片待複習`
            : "目前沒有待複習卡片，可以繼續學習新單字"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MODES.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={`bg-gradient-to-br ${m.color} text-white rounded-2xl p-5 hover:opacity-90 hover:scale-[1.02] transition-all`}
          >
            <span className="text-3xl">{m.icon}</span>
            <h3 className="text-lg font-bold mt-3">{m.title}</h3>
            <p className="text-sm opacity-80 mt-1">{m.desc}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">
          學習小提示
        </h2>
        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li>🔥 每天至少學習 5 分鐘，保持連續紀錄</li>
          <li>🧠 間隔重複法：在最佳時機複習，記憶效果最好</li>
          <li>🎯 先用閃卡模式熟悉，再用其他模式強化</li>
          <li>⌨️ 打字測驗可以訓練主動回憶，效果比選擇題更佳</li>
        </ul>
      </div>
    </div>
  );
}
