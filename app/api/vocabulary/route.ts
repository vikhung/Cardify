import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const addSchema = z.object({
  wordId: z.string().optional(),
  customTerm: z.string().min(1).optional(),
  customDef: z.string().min(1).optional(),
  customReading: z.string().optional(),
  language: z.enum(["EN", "JA"]),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { searchParams } = req.nextUrl;
  const lang = searchParams.get("lang");
  const due = searchParams.get("due") === "true";

  const vocabList = await prisma.userVocabulary.findMany({
    where: {
      userId,
      ...(lang ? { language: lang } : {}),
    },
    include: {
      word: {
        include: {
          examples: true,
          translations: true,
          tags: true,
        },
      },
      srsRecord: true,
    },
    orderBy: { createdAt: "desc" },
  });

  if (due) {
    const now = new Date();
    return NextResponse.json(
      vocabList.filter(
        (v) => !v.srsRecord || v.srsRecord.dueDate <= now
      )
    );
  }

  return NextResponse.json(vocabList);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  try {
    const body = await req.json();
    const parsed = addSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });

    const { wordId, customTerm, customDef, customReading, language, notes } =
      parsed.data;

    if (!wordId && !customTerm) {
      return NextResponse.json(
        { error: "wordId 或 customTerm 必填" },
        { status: 400 }
      );
    }

    const existing = wordId
      ? await prisma.userVocabulary.findUnique({
          where: { userId_wordId: { userId, wordId } },
        })
      : null;

    if (existing) {
      return NextResponse.json({ error: "單字已在詞庫中" }, { status: 409 });
    }

    const vocab = await prisma.userVocabulary.create({
      data: {
        userId,
        wordId: wordId ?? null,
        customTerm: customTerm ?? null,
        customDef: customDef ?? null,
        customReading: customReading ?? null,
        language,
        notes: notes ?? null,
      },
    });

    await prisma.sRSRecord.create({
      data: { userId, userVocabId: vocab.id },
    });

    return NextResponse.json(vocab, { status: 201 });
  } catch {
    return NextResponse.json({ error: "伺服器錯誤" }, { status: 500 });
  }
}
