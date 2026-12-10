"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { myProfile, supabase } from "@/lib/supabase";
import type { Conversation, Message, Profile } from "@/lib/types";

type Row = { id: string; other: Profile | undefined; last: Message | undefined; at: string };

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
function ago(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, secs] of [["day", 86400], ["hour", 3600], ["minute", 60]] as const) {
    if (Math.abs(s) >= secs) return rtf.format(Math.round(s / secs), unit);
  }
  return "just now";
}

export default function ChatsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return router.replace("/login");
        const me = (await myProfile()) as Profile | null;
        if (!me) return router.replace("/onboarding");

        const { data: convs, error: e1 } = await supabase.from("conversations").select("*");
        if (e1) throw e1;
        const list = (convs ?? []) as Conversation[];
        if (list.length === 0) return setRows([]);
        const ids = list.map((c) => c.id);
        const otherIds = list.map((c) => (c.a === me.id ? c.b : c.a));

        const [{ data: people, error: e2 }, { data: msgs, error: e3 }] = await Promise.all([
          supabase.from("profiles").select("*").in("id", otherIds),
          // ponytail: pulls every message to find the latest per thread; fine for demo-sized data, use a view/RPC if threads grow.
          supabase.from("messages").select("*").in("conversation_id", ids).order("created_at", { ascending: false }).order("id", { ascending: false }),
        ]);
        if (e2) throw e2;
        if (e3) throw e3;

        const out = list.map((c) => {
          const last = (msgs as Message[]).find((m) => m.conversation_id === c.id);
          const otherId = c.a === me.id ? c.b : c.a;
          return { id: c.id, other: (people as Profile[]).find((p) => p.id === otherId), last, at: last?.created_at ?? c.created_at };
        });
        setRows(out.sort((x, y) => y.at.localeCompare(x.at)));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't load your chats.");
      }
    })();
  }, [router]);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-6">
        <h1 className="font-serif text-3xl text-ink">Chats</h1>

        {error ? (
          <p role="alert" className="mt-6 rounded-3xl bg-card p-4 text-sm">{error}</p>
        ) : !rows ? (
          <p className="mt-6 text-ink/60" aria-live="polite">Loading your chats…</p>
        ) : rows.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-card p-6 text-center backdrop-blur">
            <p className="font-serif text-xl">No chats yet</p>
            <p className="mt-1 text-sm text-ink/70">Say hi to someone who shares your vibe.</p>
            <Link href="/buddies" className="mt-4 inline-block rounded-full bg-olive px-5 py-2 text-white hover:bg-olive-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark focus-visible:ring-offset-2">
              Find buddies
            </Link>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/chats/${r.id}`} className="block rounded-3xl bg-card p-4 backdrop-blur transition hover:bg-card-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-lg">{r.other?.name ?? "Buddy"}</span>
                    <time dateTime={r.at} className="shrink-0 text-xs text-ink/60">{ago(r.at)}</time>
                  </div>
                  <p className="mt-1 truncate text-sm text-ink/70">{r.last?.body ?? "No messages yet — say hi!"}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
