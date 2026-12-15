
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      if (data.session) {
        window.location.href = "/";
      } else {
        setMessage(
          "Account created! Please check your email to verify your account before logging in."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create your account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F5F2] px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E7DDDA] bg-white p-8 shadow-sm">

        <div className="mb-8">
          <Link href="/signup" className="inline-block">
            <span className="font-[var(--font-lora)] text-2xl font-bold tracking-tight text-[#5D4744]">
              ZenTrack<span className="text-[#A37F81]">.</span>
            </span>
          </Link>
          <p className="mt-1 text-xs tracking-wide text-[#806C69]">
            Your career companion
          </p>
        </div>

        <h1 className="font-[var(--font-lora)] text-3xl font-semibold text-[#5D4744]">
          Create your account
        </h1>

        <p className="mt-2 text-sm text-[#806C69]">
          Start organizing your job and internship applications with ZenTrack.
        </p>

        <form onSubmit={handleSignup} className="mt-8 space-y-5">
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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-lg border border-[#E7DDDA] px-4 py-3 text-sm outline-none focus:border-[#A37F81]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          {message && (
            <p className="text-sm text-green-700">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#A37F81] py-3 font-medium text-white transition hover:bg-[#806C69] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#806C69]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#765B56]">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
