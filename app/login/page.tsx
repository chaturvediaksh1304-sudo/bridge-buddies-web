"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, myProfile } from "@/lib/supabase";

const reassurances = ["Verified students only", "Comfort-first matching", "You choose when to meet"];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) router.replace((await myProfile()) ? "/buddies" : "/onboarding");
    });
  }, [router]);

  const goNext = async () => router.replace((await myProfile()) ? "/buddies" : "/onboarding");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      if (mode === "signup") {
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "Could not create your account.");
        }
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(mode === "signin" ? "Wrong email or password." : error.message);
      await goNext();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setPending(false);
    }
  }

  const signup = mode === "signup";
  const field =
    "w-full rounded-xl border border-line bg-paper px-4 py-3 placeholder:text-muted transition-colors focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ink";

  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl gap-4 p-4 md:grid-cols-2 md:gap-6 md:p-6">
      <section className="grain relative flex flex-col justify-between gap-6 overflow-hidden rounded-[2rem] bg-forest p-6 text-white md:rounded-[2.5rem] md:p-12">
        <p className="display text-lg">bridge buddies</p>
        <div>
          <h1 className="display text-[clamp(2.25rem,6vw,4.5rem)]">
            Hi there. Let&apos;s find your people.
          </h1>
          <ul className="mt-6 hidden space-y-3 text-white/90 md:block">
            {reassurances.map((r) => (
              <li key={r} className="flex items-center gap-3">
                <span aria-hidden className="grid size-6 place-items-center rounded-lg bg-lime text-xs text-ink">✓</span>
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-white/80 md:hidden">{reassurances.join(" · ")}</p>
        </div>
      </section>

      <section className="flex items-center justify-center md:px-6">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
          <div role="tablist" aria-label="Account" className="mb-6 flex gap-2">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`rounded-xl px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                  mode === m ? "bg-sky text-ink" : "bg-paper text-muted hover:text-ink"
                }`}
              >
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
              <input id="email" type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@university.edu" />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
              <input id="password" type="password" required minLength={signup ? 8 : undefined} maxLength={72}
                autoComplete={signup ? "new-password" : "current-password"} value={password}
                onChange={(e) => setPassword(e.target.value)} className={field}
                placeholder={signup ? "At least 8 characters" : ""} />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-peach/40 px-4 py-2 text-sm text-ink">
                {error}
              </p>
            )}

            <button type="submit" disabled={pending}
              className="w-full rounded-xl bg-ink py-3 font-medium text-white transition hover:bg-forest-deep disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
              {pending ? "One moment…" : signup ? "Create account" : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
