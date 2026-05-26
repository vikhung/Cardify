import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function SettingsPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, preferredLang: true, createdAt: true },
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">設定</h1>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200">帳號資訊</h2>
        <div className="space-y-2 text-sm">
          <div className="flex gap-3">
            <span className="text-slate-500 dark:text-slate-400 w-20">姓名</span>
            <span className="text-slate-800 dark:text-slate-100">{user?.name ?? "—"}</span>
          </div>
          <div className="flex gap-3">
            <span className="text-slate-500 dark:text-slate-400 w-20">電子信箱</span>
            <span className="text-slate-800 dark:text-slate-100">{user?.email}</span>
          </div>
          <div className="flex gap-3">
            <span className="text-slate-500 dark:text-slate-400 w-20">加入時間</span>
            <span className="text-slate-800 dark:text-slate-100">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("zh-TW") : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200">學習設定</h2>
        <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2">
          <p>🎯 每日最多學習新卡片：10 張</p>
          <p>⏱️ 每次學習最多複習：20 張</p>
          <p>📊 使用 SM-2 間隔重複演算法</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">快速連結</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/vocabulary/add" className="px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-sm">
            新增單字
          </Link>
          <Link href="/sets" className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm">
            瀏覽系列
          </Link>
          <Link href="/achievements" className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-lg text-sm">
            我的成就
          </Link>
        </div>
      </div>
    </div>
  );
}
