"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import { myProfile, supabase } from "@/lib/supabase";
import type { Conversation, Message, Profile } from "@/lib/types";

const ICEBREAKERS = ["Want to grab coffee this week?", "Any good quiet study spots?", "What do you miss from home?"];
const MAX = 1000;
const AVATARS = ["bg-peach", "bg-sky", "bg-lime"];
// Realtime echoes our own insert too, so dedupe by id.
const append = (m: Message) => (cur: Message[] | null) => (cur?.some((x) => x.id === m.id) ? cur : [...(cur ?? []), m]);

export default function ThreadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [me, setMe] = useState<Profile | null>(null);
  const [them, setThem] = useState<Profile | null>(null);
  const [msgs, setMsgs] = useState<Message[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [sendError, setSendError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return router.replace("/login");
        const mine = (await myProfile()) as Profile | null;
        if (!mine) return router.replace("/onboarding");

        const { data: conv, error: e1 } = await supabase.from("conversations").select("*").eq("id", id).maybeSingle();
        if (e1) throw e1;
        if (!conv) throw new Error("This chat doesn't exist or isn't yours.");
        const c = conv as Conversation;
        const otherId = c.a === mine.id ? c.b : c.a;

        const [{ data: other, error: e2 }, { data: rows, error: e3 }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", otherId).single(),
          supabase.from("messages").select("*").eq("conversation_id", id).order("created_at").order("id"),
        ]);
        if (e2) throw e2;
        if (e3) throw e3;
        if (cancelled) return;
        setMe(mine);
        setThem(other as Profile);
        // Merge with anything realtime already delivered.
        setMsgs((cur) => {
          const all = [...(rows as Message[]), ...(cur ?? [])];
          return all.filter((m, i) => all.findIndex((x) => x.id === m.id) === i).sort((x, y) => x.created_at.localeCompare(y.created_at) || x.id - y.id);
        });
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Couldn't load this chat.");
      }
    })();

    // Unique topic per effect run: supabase.channel() returns an existing channel with the same
    // topic, and on a quick remount (Strict Mode, back/forward) that one is still leaving, so the
    // new subscription would silently never join.
    const channel = supabase
      .channel(`messages:${id}:${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "conversation_id=eq." + id }, (p) => setMsgs(append(p.new as Message)))
      .subscribe();
    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [id, router]);

  useEffect(() => {
    // Scroll the document, not a sentinel, so the newest bubble clears the sticky composer.
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  async function send() {
    const body = draft.trim();
    if (!body || pending || !me) return;
    setPending(true);
    setSendError("");
    const { data, error } = await supabase.from("messages").insert({ conversation_id: id, sender: me.id, body }).select().single();
    setPending(false);
    if (error) return setSendError("Message didn't send. Try again?");
    setMsgs(append(data as Message));
    setDraft("");
  }

  const empty = msgs?.length === 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <Nav />
      <header className="mx-auto w-full max-w-2xl px-4 pt-4">
        <Link href="/chats" className="inline-block rounded-xl bg-paper px-3 py-1.5 text-sm text-ink transition hover:bg-sky/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink">
          ← All chats
        </Link>
        <div className="mt-4 flex items-center gap-4 border-b border-line pb-4">
          <span aria-hidden="true" className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-semibold text-ink ${them ? AVATARS[them.name.charCodeAt(0) % AVATARS.length] : "bg-paper"}`}>
            {them?.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="display text-3xl md:text-4xl">{them?.name ?? (loadError ? "Chat" : "…")}</h1>
            {them?.home && <p className="text-sm text-muted">{them.home}</p>}
          </div>
        </div>
        {them?.is_demo && <p className="mt-3 inline-block rounded-xl bg-lime/50 px-3 py-1 text-xs text-ink">Demo buddy — replies automatically</p>}
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4" aria-live="polite">
        {loadError ? (
          <p role="alert" className="rounded-2xl border border-line bg-white p-4 text-sm shadow-sm">{loadError}</p>
        ) : !msgs ? (
          <p className="text-muted">Loading messages…</p>
        ) : empty ? (
          <p className="mt-10 text-center font-display text-xl font-semibold text-muted">Start small — a quick hello goes a long way.</p>
        ) : (
          <ul className="space-y-2">
            {msgs.map((m) => {
              const mine = m.sender === me?.id;
              return (
                <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <p className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 ${mine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-paper text-ink"}`}>
                    {m.body}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {!loadError && (
        <footer className="sticky bottom-0 mx-auto w-full max-w-2xl bg-white/80 px-4 pb-4 pt-2 backdrop-blur">
          {empty && (
            <div className="mb-2 flex flex-wrap gap-2">
              {ICEBREAKERS.map((t) => (
                <button key={t} type="button" onClick={() => { setDraft(t); input.current?.focus(); }}
                  className="rounded-xl bg-sky/40 px-3 py-1.5 text-sm text-ink transition hover:bg-sky focus:outline-none focus-visible:ring-2 focus-visible:ring-ink">
                  {t}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 rounded-2xl border border-line bg-white p-2 shadow-sm">
            <label htmlFor="composer" className="sr-only">Message {them?.name ?? "your buddy"}</label>
            <textarea
              id="composer"
              ref={input}
              rows={1}
              maxLength={MAX}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
              }}
              placeholder="Say something kind…"
              className="max-h-32 flex-1 resize-none bg-transparent px-3 py-2 text-ink outline-none placeholder:text-muted"
            />
            <button type="submit" disabled={!draft.trim() || pending || !me}
              className="rounded-xl bg-lime px-5 py-2.5 font-medium text-ink transition hover:-translate-y-0.5 motion-reduce:transform-none disabled:translate-y-0 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
              {pending ? "Sending…" : "Send →"}
            </button>
          </form>
          {sendError && <p role="alert" className="mt-2 text-sm text-ink">{sendError}</p>}
        </footer>
      )}
    </div>
  );
}
