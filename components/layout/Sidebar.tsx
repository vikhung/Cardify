"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", icon: "🏠", label: "首頁" },
  { href: "/vocabulary", icon: "📚", label: "我的單字" },
  { href: "/sets", icon: "🗂️", label: "系列單字" },
  { href: "/study", icon: "🎯", label: "開始學習" },
  { href: "/challenge", icon: "⚔️", label: "挑戰模式" },
  { href: "/progress", icon: "📊", label: "學習進度" },
  { href: "/achievements", icon: "🏆", label: "成就獎章" },
  { href: "/settings", icon: "⚙️", label: "設定" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col py-4 shrink-0">
      <div className="px-4 mb-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🃏</span>
          <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
            Cardify
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              )}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
