import { NextRequest, NextResponse } from "next/server";
import { verifyRegistration } from "@/lib/passkey";
import { issueCode } from "@/lib/passkey-codes";

export async function POST(req: NextRequest) {
  try {
    const { email, name, response } = await req.json();
    if (!email || !name || !response) {
      return NextResponse.json({ error: "缺少必要欄位" }, { status: 400 });
    }
    const user = await verifyRegistration(email, name, response);
    const code = issueCode(user.id);
    return NextResponse.json({ code });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "驗證失敗";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
