"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import BuddyCard from "@/components/BuddyCard";
import { myProfile, openConversation, supabase } from "@/lib/supabase";
import { rankBuddies, type Match } from "@/lib/match";
import type { Profile } from "@/lib/types";

export default function BuddiesPage() {
  const router = useRouter();
  const [me, setMe] = useState<Profile | null>(null);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return router.replace("/login");
        const profile = (await myProfile()) as Profile | null;
        if (!profile) return router.replace("/onboarding");
        const { data, error } = await supabase.from("profiles").select("*");
        if (error) throw error;
        setMe(profile);
        setMatches(rankBuddies(profile, (data ?? []) as Profile[]));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't load your buddies.");
      }
    })();
  }, [router]);

  async function sayHi(buddy: Profile) {
    if (!me) return;
    setPendingId(buddy.id);
    try {
      const id = await openConversation(me.id, buddy.id);
      router.push(`/chats/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't open the chat.");
      setPendingId(null);
    }
  }

  const topScore = matches?.[0]?.score ?? 1;

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-2xl px-4 pb-24 pt-6 md:pt-10">
        <header className="grain relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-10 text-white md:px-10 md:py-14">
          <h1 className="display text-5xl md:text-6xl">Your buddies</h1>
          <p className="mt-3 text-white/80 md:text-lg">Ranked by comfort, not by volume</p>
          {matches && matches.length > 0 && (
            <span className="mt-6 inline-block rounded-xl bg-lime px-3 py-1.5 text-sm font-medium text-ink">
              {matches.length} {matches.length === 1 ? "match" : "matches"}
            </span>
          )}
        </header>

        {error && (
          <p role="alert" className="mt-8 rounded-2xl border border-line bg-paper p-4 text-sm text-ink">
            {error}
          </p>
        )}

        {!error && matches === null && (
          <div className="mt-8 space-y-5" aria-live="polite">
            <p className="sr-only">Finding people you&apos;d feel comfortable with…</p>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                aria-hidden="true"
                className="flex animate-pulse gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm motion-reduce:animate-none"
              >
                <div className="h-16 w-16 shrink-0 rounded-2xl bg-paper" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-4 w-1/3 rounded-full bg-paper" />
                  <div className="h-3 w-1/4 rounded-full bg-paper" />
                  <div className="h-3 w-2/3 rounded-full bg-paper" />
                </div>
              </div>
            ))}
          </div>
        )}

        {matches?.length === 0 && (
          <div className="mt-8 rounded-[2rem] bg-paper p-8 text-center md:p-10">
            <p className="display text-3xl text-ink">No matches yet</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
              Adding more interests, languages and bubbles helps us find people you&apos;d click with.
            </p>
            <Link
              href="/onboarding"
              className="mt-6 inline-block rounded-xl bg-lime px-5 py-3 text-sm font-medium text-ink transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Edit your profile →
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-5">
          {matches?.map((m) => (
            <BuddyCard
              key={m.profile.id}
              match={m}
              topScore={topScore}
              pending={pendingId === m.profile.id}
              onSayHi={() => sayHi(m.profile)}
            />
          ))}
        </div>
      </main>
    </>
  );
}
