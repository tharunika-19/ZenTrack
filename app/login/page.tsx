
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      window.location.href = "/";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not log in."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F5F2] px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E7DDDA] bg-white p-8 shadow-sm">

        <div className="mb-8">
          <Link href="/login" className="inline-block">
            <span className="font-[var(--font-lora)] text-2xl font-bold tracking-tight text-[#5D4744]">
              ZenTrack<span className="text-[#A37F81]">.</span>
            </span>
          </Link>
          <p className="mt-1 text-xs tracking-wide text-[#806C69]">
            Your career companion
          </p>
        </div>

        <h1 className="font-[var(--font-lora)] text-3xl font-semibold text-[#5D4744]">
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-[#806C69]">
          Log in to continue managing your opportunities.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#5D4744]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#E7DDDA] px-4 py-3 text-sm outline-none focus:border-[#A37F81]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#5D4744]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#E7DDDA] px-4 py-3 text-sm outline-none focus:border-[#A37F81]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#A37F81] py-3 font-medium text-white transition hover:bg-[#806C69] disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#806C69]">
          Don't have an account?{" "}
          <Link href="/signup" className="font-semibold text-[#765B56]">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
