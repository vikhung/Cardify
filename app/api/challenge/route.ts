import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  // Get user's weakest 5 cards
  const weakVocab = await prisma.userVocabulary.findMany({
    where: { userId, srsRecord: { isNot: null } },
    include: {
      word: { include: { examples: true, translations: true, tags: true } },
      srsRecord: true,
    },
    orderBy: { srsRecord: { easeFactor: "asc" } },
    take: 5,
  });

  if (weakVocab.length === 0) {
    return NextResponse.json({ error: "詞庫為空，請先加入單字" }, { status: 400 });
  }

  // Collect tags from weak words
  const userWordIds = new Set(weakVocab.map((v) => v.wordId).filter(Boolean));
  const allUserWordIds = new Set(
    (
      await prisma.userVocabulary.findMany({
        where: { userId, wordId: { not: null } },
        select: { wordId: true },
      })
    ).map((v) => v.wordId!)
  );

  const tags = weakVocab.flatMap(
    (v) => v.word?.tags.map((t) => t.tag) ?? []
  );
  const uniqueTags = [...new Set(tags)];

  // Find related words not yet in user's vocab
  const relatedWords =
    uniqueTags.length > 0
      ? await prisma.word.findMany({
          where: {
            id: { notIn: [...allUserWordIds] },
            tags: { some: { tag: { in: uniqueTags } } },
          },
          include: { examples: { take: 1 }, translations: true },
          take: 10,
        })
      : [];

  const shuffled = relatedWords.sort(() => Math.random() - 0.5).slice(0, 5);

  const knownCards = weakVocab.map((v) => ({
    userVocabId: v.id,
    term: v.word?.term ?? v.customTerm ?? "",
    reading: v.word?.reading ?? v.customReading ?? null,
    definition: v.word?.definition ?? v.customDef ?? "",
    language: v.language,
    examples: (v.word?.examples ?? []).map((e) => ({
      sentence: e.sentence,
      translation: e.translation,
    })),
    srsRecord: v.srsRecord,
    isNew: false,
    mnemonic: v.mnemonic,
    isChallenge: false,
  }));

  const unknownCards = shuffled.map((w) => ({
    userVocabId: `unknown-${w.id}`,
    wordId: w.id,
    term: w.term,
    reading: w.reading ?? null,
    definition: w.definition,
    language: w.language,
    examples: w.examples.map((e) => ({ sentence: e.sentence, translation: e.translation })),
    srsRecord: null,
    isNew: true,
    mnemonic: null,
    isChallenge: true,
  }));

  const deck = [...knownCards, ...unknownCards].sort(() => Math.random() - 0.5);

  return NextResponse.json({ deck, unknownWordIds: shuffled.map((w) => w.id) });
}
