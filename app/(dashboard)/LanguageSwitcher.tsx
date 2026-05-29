"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface Props {
  currentLang: string;
  currentJlptLevel: string;
}

export default function LanguageSwitcher({ currentLang, currentJlptLevel }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showJlptPicker, setShowJlptPicker] = useState(false);

  async function switchLang(lang: string) {
    if (lang === currentLang) return;
    setLoading(true);
    try {
      await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLang: lang }),
      });
      router.refresh();
    } catch {
      toast.error("切換失敗");
    } finally {
      setLoading(false);
    }
  }

  async function switchJlptLevel(level: string) {
    setLoading(true);
    setShowJlptPicker(false);
    try {
      await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jlptLevel: level }),
      });
      router.refresh();
      toast.success(`已切換至 ${level}`);
    } catch {
      toast.error("切換失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {/* Language toggle */}
      <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
        <button
          onClick={() => switchLang("JA")}
          disabled={loading}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            currentLang === "JA"
              ? "bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 shadow-sm"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
          }`}
        >
          🇯🇵 日語
        </button>
        <button
          onClick={() => switchLang("EN")}
          disabled={loading}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            currentLang === "EN"
              ? "bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 shadow-sm"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
          }`}
        >
          🇬🇧 英語
        </button>
      </div>

      {/* JLPT level picker (Japanese only) */}
      {currentLang === "JA" && (
        <div className="relative">
          <button
            onClick={() => setShowJlptPicker(!showJlptPicker)}
            className="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 underline"
          >
            手動調整等級 ({currentJlptLevel})
          </button>
          {showJlptPicker && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-10 p-2 flex flex-col gap-1 min-w-24">
              {["N5", "N4", "N3", "N2", "N1"].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => switchJlptLevel(lvl)}
                  className={`text-sm px-3 py-1.5 rounded-lg text-left transition-colors ${
                    lvl === currentJlptLevel
                      ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 font-bold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
