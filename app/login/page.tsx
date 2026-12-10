"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, myProfile } from "@/lib/supabase";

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
    "w-full rounded-2xl bg-card-soft px-4 py-3 placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <h1 className="mb-2 text-center font-serif text-4xl">Bridge Buddies</h1>
      <p className="mb-8 text-center text-ink/70">Low-pressure friends, close to campus.</p>

      <div className="rounded-3xl bg-card p-6 shadow-sm backdrop-blur">
        <div role="tablist" aria-label="Account" className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-card-soft p-1">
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
              className={`rounded-full py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark ${
                mode === m ? "bg-olive text-white" : "text-ink"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@university.edu" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
            <input id="password" type="password" required minLength={signup ? 8 : undefined} maxLength={72}
              autoComplete={signup ? "new-password" : "current-password"} value={password}
              onChange={(e) => setPassword(e.target.value)} className={field}
              placeholder={signup ? "At least 8 characters" : ""} />
          </div>

          {error && (
            <p role="alert" className="rounded-2xl bg-card-soft px-4 py-2 text-sm text-ink">
              {error}
            </p>
          )}

          <button type="submit" disabled={pending}
            className="w-full rounded-full bg-olive py-3 font-medium text-white transition hover:bg-olive-dark disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark focus-visible:ring-offset-2">
            {pending ? "One moment…" : signup ? "Create account" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
