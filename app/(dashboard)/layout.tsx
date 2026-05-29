import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/layout/TopNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id! },
    select: { jlptLevel: true, preferredLang: true },
  });

  const jlptLevel = user?.jlptLevel ?? "N5";
  const lang = user?.preferredLang ?? "JA";

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar jlptLevel={jlptLevel} lang={lang} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav user={session.user} jlptLevel={jlptLevel} lang={lang} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
