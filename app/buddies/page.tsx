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
      <main className="mx-auto max-w-md px-4 pb-24 pt-6">
        <h1 className="font-serif text-4xl text-ink">Your buddies</h1>
        <p className="mt-1 text-ink/70">Ranked by comfort, not by volume</p>

        {error && (
          <p role="alert" className="mt-6 rounded-3xl bg-card p-4 text-sm text-ink">
            {error}
          </p>
        )}

        {!error && matches === null && (
          <p className="mt-6 animate-pulse text-ink/60" aria-live="polite">
            Finding people you&apos;d feel comfortable with…
          </p>
        )}

        {matches?.length === 0 && (
          <div className="mt-6 rounded-3xl bg-card p-6 text-center backdrop-blur">
            <p className="font-serif text-xl text-ink">No matches yet</p>
            <p className="mt-2 text-sm text-ink/70">
              Adding more interests, languages and bubbles helps us find people you&apos;d click with.
            </p>
            <Link
              href="/onboarding"
              className="mt-4 inline-block rounded-full bg-olive px-5 py-2 text-sm font-medium text-white hover:bg-olive-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-dark"
            >
              Edit your profile
            </Link>
          </div>
        )}

        <div className="mt-6 space-y-4">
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
