import { NextRequest, NextResponse } from "next/server";
import { createRegistrationOptions } from "@/lib/passkey";

export async function POST(req: NextRequest) {
  try {
    const { email, name } = await req.json();
    if (!email || !name) {
      return NextResponse.json({ error: "缺少 email 或 name" }, { status: 400 });
    }
    const options = await createRegistrationOptions(email as string, name as string);
    return NextResponse.json(options);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "未知錯誤";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
