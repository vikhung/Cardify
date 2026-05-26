"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";

interface Props {
  user: { name?: string | null; email?: string | null };
}

export default function TopNav({ user }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <header className="h-14 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-end px-6 gap-4 shrink-0">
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
