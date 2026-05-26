import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function SetsPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [sets, userVocabWordIds] = await Promise.all([
    prisma.wordSet.findMany({
      include: { words: true },
      orderBy: { nameEn: "asc" },
    }),
    prisma.userVocabulary
      .findMany({
        where: { userId, wordId: { not: null } },
        select: { wordId: true },
      })
      .then((vs) => new Set(vs.map((v) => v.wordId!))),
  ]);

  const enSets = sets.filter((s) => s.language === "EN");
  const jaSets = sets.filter((s) => s.language === "JA");

  function SetGroup({
    title,
    items,
  }: {
    title: string;
    items: typeof sets;
  }) {
    return (
      <div>
        <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">
          {title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((set) => {
            const enrolled = set.words.filter((w) =>
              userVocabWordIds.has(w.wordId)
            ).length;
            const total = set.words.length;
            const pct = total > 0 ? Math.round((enrolled / total) * 100) : 0;

            return (
              <Link
                key={set.id}
                href={`/sets/${set.slug}`}
                className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-2xl">{set.emoji}</span>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 mt-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {set.nameEn}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {set.nameJa}
                    </p>
                  </div>
                  {enrolled === total && total > 0 && (
                    <span className="text-green-500 text-xl">✅</span>
                  )}
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>{total} 個單字</span>
                    <span>{enrolled}/{total} 已加入</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          系列單字
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          共 {sets.length} 組系列，點擊查看詳情並加入詞庫
        </p>
      </div>

      <SetGroup title="🇬🇧 英文系列" items={enSets} />
      <SetGroup title="🇯🇵 日文系列" items={jaSets} />
    </div>
  );
}
