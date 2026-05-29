"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { startAuthentication } from "@simplewebauthn/browser";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePasskeyLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Get authentication options
      const optRes = await fetch("/api/auth/passkey/login-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!optRes.ok) {
        const d = await optRes.json();
        throw new Error(d.error ?? "無法取得 Passkey 選項");
      }
      const options = await optRes.json();

      // 2. Trigger device authentication
      let assertion;
      try {
        assertion = await startAuthentication({ optionsJSON: options });
      } catch (err) {
        if (err instanceof Error && err.name === "NotAllowedError") {
          throw new Error("取消了 Passkey 驗證，請再試一次");
        }
        throw err;
      }

      // 3. Verify on server and get one-time code
      const verRes = await fetch("/api/auth/passkey/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, response: assertion }),
      });
      if (!verRes.ok) {
        const d = await verRes.json();
        throw new Error(d.error ?? "Passkey 驗證失敗");
      }
      const { code } = await verRes.json();

      // 4. Exchange code for NextAuth session
      const signInRes = await signIn("passkey-code", { code, redirect: false });
      if (signInRes?.error) throw new Error("登入失敗，請重試");

      toast.success("登入成功！");
      router.push("/");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "登入失敗";
      setError(msg);
    } finally {
      setLoading(false);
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
            登入
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            輸入信箱後，裝置將請求生物辨識或 PIN 碼驗證
          </p>

          <form onSubmit={handlePasskeyLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                電子信箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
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
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin text-lg">⏳</span>
                  驗證中…
                </>
              ) : (
                <>
                  <span>🔐</span>
                  使用 Passkey 登入
                </>
              )}
            </button>
          </form>

          {/* Passkey hint */}
          <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-xs text-slate-500 dark:text-slate-400 text-center">
            🔒 無需密碼 · 裝置驗證更安全
          </div>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            還沒有帳號？{" "}
            <Link
              href="/register"
              className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
            >
              立即註冊
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
