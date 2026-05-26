import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import VocabularyList from "./VocabularyList";

export default async function VocabularyPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const vocab = await prisma.userVocabulary.findMany({
    where: { userId },
    include: {
      word: {
        include: { examples: true, translations: true, tags: true },
      },
      srsRecord: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            我的單字
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            共 {vocab.length} 個單字
          </p>
        </div>
        <Link
          href="/vocabulary/add"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          + 新增單字
        </Link>
      </div>

      <VocabularyList initialVocab={JSON.parse(JSON.stringify(vocab))} />
    </div>
  );
}
