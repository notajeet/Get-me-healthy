// Landing — picks who you are. Until auth is wired up this is a soft mode-switch.

import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function Landing() {
  return (
    <main className="max-w-md mx-auto px-5 pt-12 pb-10">
      <div className="flex justify-end mb-4 anim-in">
        <ThemeToggle />
      </div>
      <div className="anim-in" style={{ animationDelay: "0ms" }}>
        <div className="text-xs tracking-[0.4px] uppercase font-semibold text-textDim">
          get.mehealthy
        </div>
        <h1 className="font-display text-4xl font-bold mt-2 leading-tight">
          Your plan,<br />every day.
        </h1>
        <p className="text-textDim mt-3 leading-relaxed">
          Meals, workouts, progress — all in one place. Built for coaches and the people they coach.
        </p>
      </div>

      <div className="space-y-3 mt-10">
        <Link
          href="/today"
          className="card rounded-2xl p-5 flex items-center justify-between anim-in hover:bg-surface2 transition-colors"
          style={{ animationDelay: "100ms" }}
        >
          <div>
            <div className="text-xs uppercase tracking-wider text-textDim font-semibold">
              I&apos;m a client
            </div>
            <div className="font-display text-xl font-bold mt-1">Open my plan →</div>
            <div className="text-sm text-textDim mt-1">Demo: Amandeep&apos;s today view</div>
          </div>
          <div className="text-3xl">📱</div>
        </Link>

        <Link
          href="/coach"
          className="card rounded-2xl p-5 flex items-center justify-between anim-in hover:bg-surface2 transition-colors"
          style={{ animationDelay: "180ms" }}
        >
          <div>
            <div className="text-xs uppercase tracking-wider text-textDim font-semibold">
              I&apos;m the coach
            </div>
            <div className="font-display text-xl font-bold mt-1">Coach dashboard →</div>
            <div className="text-sm text-textDim mt-1">All clients, progress at a glance</div>
          </div>
          <div className="text-3xl">📊</div>
        </Link>
      </div>

      <div className="text-center mt-16 text-textFaint text-[11px] tracking-[1px] uppercase font-semibold">
        <span className="text-textDim">get.mehealthy</span> · v0.2
      </div>
    </main>
  );
}
