import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";
import EnrollButton from "./EnrollButton";

export default async function SetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  const userId = session!.user!.id!;
  const { slug } = await params;

  const [set, userVocabWordIds] = await Promise.all([
    prisma.wordSet.findUnique({
      where: { slug },
      include: {
        words: {
          include: {
            word: {
              include: { examples: { take: 1 }, translations: true },
            },
          },
          orderBy: { position: "asc" },
        },
      },
    }),
    prisma.userVocabulary
      .findMany({
        where: { userId, wordId: { not: null } },
        select: { wordId: true },
      })
      .then((vs) => new Set(vs.map((v) => v.wordId!))),
  ]);

  if (!set) notFound();

  const enrolled = set.words.filter((w) => userVocabWordIds.has(w.wordId)).length;
  const total = set.words.length;
  const allEnrolled = enrolled === total;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/sets"
          className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          ← 返回
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-4xl">{set.emoji}</span>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-2">
              {set.nameEn}
            </h1>
            <p className="text-slate-500 dark:text-slate-400">{set.nameJa}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {enrolled}/{total} 已加入詞庫
            </p>
            <EnrollButton
              slug={slug}
              allEnrolled={allEnrolled}
              remaining={total - enrolled}
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${total > 0 ? (enrolled / total) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {set.words.map(({ word, wordId }) => {
          const isEnrolled = userVocabWordIds.has(wordId);
          const translation = word.translations.find(
            (t) => t.targetLang === (set.language === "EN" ? "JA" : "EN")
          )?.translation;

          return (
            <div
              key={wordId}
              className={`bg-white dark:bg-slate-800 rounded-xl border p-4 ${
                isEnrolled
                  ? "border-green-200 dark:border-green-800"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-green-500 mt-0.5">
                  {isEnrolled ? "✅" : "○"}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {word.term}
                    </span>
                    {word.reading && (
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        ({word.reading})
                      </span>
                    )}
                    <PronunciationButton
                      text={word.term}
                      language={set.language}
                      size="sm"
                    />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {word.definition}
                  </p>
                  {translation && (
                    <p className="text-sm text-indigo-600 dark:text-indigo-400">
                      {translation}
                    </p>
                  )}
                  {word.examples[0] && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 italic">
                      {word.examples[0].sentence}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
