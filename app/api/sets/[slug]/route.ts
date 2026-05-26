import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { slug } = await params;

  const [set, userVocabWordIds] = await Promise.all([
    prisma.wordSet.findUnique({
      where: { slug },
      include: {
        words: {
          include: {
            word: {
              include: { examples: true, translations: true, tags: true },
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

  if (!set) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    ...set,
    words: set.words.map((sw) => ({
      ...sw,
      enrolled: userVocabWordIds.has(sw.wordId),
    })),
  });
}
