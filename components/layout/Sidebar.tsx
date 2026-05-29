"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  jlptLevel: string;
  lang: string;
}

interface NavChild {
  href: string;
  icon: string;
  label: string;
}

interface NavGroup {
  type: "group";
  id: string;
  icon: string;
  label: string;
  children: NavChild[];
}

interface NavItem {
  type: "item";
  href: string;
  icon: string;
  label: string;
}

type NavEntry = NavGroup | NavItem;

const NAV: NavEntry[] = [
  {
    type: "group",
    id: "vocab-cards",
    icon: "📚",
    label: "單字卡片",
    children: [
      { href: "/vocabulary", icon: "📝", label: "我的單字" },
      { href: "/study", icon: "🎯", label: "單字學習" },
    ],
  },
  {
    type: "group",
    id: "vocab-challenge",
    icon: "⚔️",
    label: "單字挑戰",
    children: [
      { href: "/sets", icon: "🗂️", label: "系列單字" },
      { href: "/daily-word", icon: "🌟", label: "每日單字" },
      { href: "/level-challenge", icon: "🏅", label: "單字闖關" },
    ],
  },
  {
    type: "group",
    id: "dialogue",
    icon: "💬",
    label: "對話挑戰",
    children: [
      { href: "/dialogue", icon: "🗣️", label: "系統對話" },
    ],
  },
  {
    type: "group",
    id: "jlpt",
    icon: "📜",
    label: "認證前哨",
    children: [
      { href: "/jlpt-mock", icon: "🎖️", label: "模擬考試" },
    ],
  },
  { type: "item", href: "/progress", icon: "📊", label: "學習進度" },
  { type: "item", href: "/achievements", icon: "🏆", label: "成就獎章" },
  { type: "item", href: "/settings", icon: "⚙️", label: "設定" },
];

const LEVEL_COLORS: Record<string, string> = {
  N5: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  N4: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  N3: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  N2: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  N1: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

export default function Sidebar({ jlptLevel, lang }: Props) {
  const pathname = usePathname();

  const isChildActive = (children: NavChild[]) =>
    children.some((c) => pathname.startsWith(c.href));

  const initialOpen = NAV.reduce<Record<string, boolean>>((acc, entry) => {
    if (entry.type === "group") {
      acc[entry.id] = isChildActive(entry.children) || entry.id === "vocab-cards";
    }
    return acc;
  }, {});

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(initialOpen);

  const toggle = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <aside className="w-56 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col py-4 shrink-0">
      {/* Logo */}
      <div className="px-4 mb-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🃏</span>
          <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
            Cardify
          </span>
        </Link>
      </div>

      {/* Language + Level badge */}
      <div className="px-4 mb-4 flex items-center gap-2">
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
          {lang === "JA" ? "🇯🇵 日語" : "🇬🇧 英語"}
        </span>
        {lang === "JA" && (
          <span className={cn("text-xs font-bold px-2 py-1 rounded-full", LEVEL_COLORS[jlptLevel] ?? LEVEL_COLORS.N5)}>
            {jlptLevel}
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        {NAV.map((entry) => {
          if (entry.type === "item") {
            const active =
              entry.href === "/"
                ? pathname === "/"
                : pathname.startsWith(entry.href);
            return (
              <Link
                key={entry.href}
                href={entry.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                )}
              >
                <span className="text-base">{entry.icon}</span>
                {entry.label}
              </Link>
            );
          }

          const groupActive = isChildActive(entry.children);
          const isOpen = openGroups[entry.id];

          return (
            <div key={entry.id}>
              <button
                onClick={() => toggle(entry.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors",
                  groupActive
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                )}
              >
                <span className="text-base">{entry.icon}</span>
                <span className="flex-1 text-left">{entry.label}</span>
                <span className={cn("text-xs transition-transform duration-200", isOpen ? "rotate-90" : "")}>
                  ▶
                </span>
              </button>

              {isOpen && (
                <div className="ml-4 mt-0.5 space-y-0.5">
                  {entry.children.map((child) => {
                    const active = pathname.startsWith(child.href);
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors",
                          active
                            ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-medium"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                        )}
                      >
                        <span className="text-sm">{child.icon}</span>
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
