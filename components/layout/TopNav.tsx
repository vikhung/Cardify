"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";

interface Props {
  user: { name?: string | null; email?: string | null };
  jlptLevel: string;
  lang: string;
}

const LEVEL_COLORS: Record<string, string> = {
  N5: "text-green-600 dark:text-green-400",
  N4: "text-blue-600 dark:text-blue-400",
  N3: "text-yellow-600 dark:text-yellow-400",
  N2: "text-orange-600 dark:text-orange-400",
  N1: "text-red-600 dark:text-red-400",
};

export default function TopNav({ user, jlptLevel, lang }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <header className="h-14 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-end px-6 gap-4 shrink-0">
      {/* JLPT level indicator */}
      {lang === "JA" && (
        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-slate-400 dark:text-slate-500">目前等級</span>
          <span className={`font-bold text-base ${LEVEL_COLORS[jlptLevel] ?? LEVEL_COLORS.N5}`}>
            {jlptLevel}
          </span>
        </div>
      )}

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <span className="text-xl">👤</span>
          <span className="max-w-32 truncate">{user.name ?? user.email}</span>
        </button>

        {open && (
          <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
            >
              登出
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
