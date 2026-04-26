"use client";

// Magic-link login. Supabase emails the user a 6-digit code or one-tap link.
// Until env vars are set this gracefully shows demo mode.

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!supabaseConfigured) {
      setError("Supabase not configured yet. Set env vars in Vercel.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/today` }
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto px-5 pt-12 pb-10">
      <div className="flex justify-end mb-4 anim-in">
        <ThemeToggle />
      </div>
      <div className="anim-in">
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          get.mehealthy
        </div>
        <h1 className="font-display text-3xl font-bold mt-2 leading-tight">Welcome back</h1>
        <p className="text-textDim mt-2 leading-relaxed">
          Enter your email and we&apos;ll send you a magic link.
        </p>
      </div>

      {!sent ? (
        <form onSubmit={handleSubmit} className="mt-8 space-y-3 anim-in" style={{ animationDelay: "100ms" }}>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3.5 bg-surface1 border border-line2 rounded-xl text-base outline-none focus:border-protein"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-protein text-bg font-semibold disabled:opacity-50 active:scale-[0.98] transition-transform"
          >
            {loading ? "Sending..." : "Send magic link"}
          </button>
          {error && (
            <div className="text-sm text-fat bg-fat/10 border border-fat/20 rounded-xl p-3">
              {error}
            </div>
          )}
        </form>
      ) : (
        <div className="mt-8 anim-in">
          <div className="card rounded-2xl p-5">
            <div className="text-3xl mb-3">📬</div>
            <div className="font-display font-bold text-lg">Check your inbox</div>
            <div className="text-textDim text-sm mt-1.5">
              We sent a magic link to <b className="text-text">{email}</b>. Tap it to sign in.
            </div>
          </div>
        </div>
      )}

      <div className="text-center mt-12 text-textFaint text-[11px] tracking-[1px] uppercase font-semibold">
        <span className="text-textDim">get.mehealthy</span>
      </div>
    </main>
  );
}
