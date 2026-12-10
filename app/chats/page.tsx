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

const AVATARS = ["bg-peach", "bg-sky", "bg-lime"];
const avatar = (name: string) => AVATARS[name.charCodeAt(0) % AVATARS.length];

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
      <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-6">
        <header className="grain relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-10 text-white md:px-10 md:py-14">
          <h1 className="display text-5xl md:text-6xl">Chats</h1>
          <p className="mt-3 max-w-md text-white/80">Your conversations with buddies, newest first.</p>
        </header>

        {error ? (
          <p role="alert" className="mt-6 rounded-2xl border border-line bg-white p-4 text-sm shadow-sm">{error}</p>
        ) : !rows ? (
          <p className="mt-6 text-muted" aria-live="polite">Loading your chats…</p>
        ) : rows.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
            <p className="display text-3xl">No chats yet</p>
            <p className="mt-2 text-sm text-muted">Say hi to someone who shares your vibe.</p>
            <Link href="/buddies" className="mt-5 inline-block rounded-xl bg-ink px-5 py-3 font-medium text-white transition hover:-translate-y-0.5 motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
              Find a buddy →
            </Link>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {rows.map((r) => {
              const name = r.other?.name ?? "Buddy";
              return (
                <li key={r.id}>
                  <Link href={`/chats/${r.id}`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ink">
                    <span aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-semibold text-ink ${avatar(name)}`}>
                      {name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-lg font-semibold text-ink">{name}</span>
                        <time dateTime={r.at} className="shrink-0 text-xs text-muted">{ago(r.at)}</time>
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted">{r.last?.body ?? "No messages yet — say hi!"}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
