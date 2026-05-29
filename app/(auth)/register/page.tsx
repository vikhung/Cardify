"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { startRegistration } from "@simplewebauthn/browser";

type Step = "form" | "creating" | "done";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<Step>("form");
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStep("creating");

    try {
      // 1. Get registration options from server
      const optRes = await fetch("/api/auth/passkey/register-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      if (!optRes.ok) {
        const d = await optRes.json();
        throw new Error(d.error ?? "無法取得 Passkey 選項");
      }
      const options = await optRes.json();

      // 2. Ask browser / device to create the passkey
      let credential;
      try {
        credential = await startRegistration({ optionsJSON: options });
      } catch (err) {
        if (err instanceof Error && err.name === "NotAllowedError") {
          throw new Error("取消了 Passkey 建立，請再試一次");
        }
        throw err;
      }

      // 3. Verify with server and get one-time code
      const verRes = await fetch("/api/auth/passkey/register-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, response: credential }),
      });
      if (!verRes.ok) {
        const d = await verRes.json();
        throw new Error(d.error ?? "Passkey 驗證失敗");
      }
      const { code } = await verRes.json();

      // 4. Sign in via NextAuth with the one-time code
      const signInRes = await signIn("passkey-code", { code, redirect: false });
      if (signInRes?.error) throw new Error("登入失敗，請重試");

      setStep("done");
      toast.success("帳號建立成功！");
      router.push("/");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "註冊失敗";
      setError(msg);
      setStep("form");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
            🃏 Cardify
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            輕鬆記憶英文・日文單字
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">
            建立帳號
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            使用裝置的生物辨識或 PIN 碼保護帳號，免密碼更安全
          </p>

          {/* Passkey info banner */}
          <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-xl p-4 mb-6 flex gap-3">
            <span className="text-2xl shrink-0">🔐</span>
            <div>
              <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">
                什麼是 Passkey？
              </p>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                系統不儲存密碼，改以裝置公鑰驗證身份。臉部辨識、指紋或 PIN 碼即可登入，更安全也更方便。
              </p>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                姓名
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={step !== "form"}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                placeholder="你的名字"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                電子信箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={step !== "form"}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                placeholder="you@example.com"
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg px-4 py-3 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={step !== "form"}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {step === "creating" ? (
                <>
                  <span className="animate-spin text-lg">⏳</span>
                  建立 Passkey 中…
                </>
              ) : (
                <>
                  <span>🔐</span>
                  建立帳號（使用 Passkey）
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            已有帳號？{" "}
            <Link
              href="/login"
              className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
            >
              立即登入
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
