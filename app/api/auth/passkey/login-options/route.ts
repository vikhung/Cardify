import { NextRequest, NextResponse } from "next/server";
import { createAuthenticationOptions } from "@/lib/passkey";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "缺少 email" }, { status: 400 });
    }
    const options = await createAuthenticationOptions(email as string);
    return NextResponse.json(options);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "未知錯誤";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
