"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Wave = { id: number; from_home: string | null; to_home: string | null; created_at: string };

const MAX = 8;

function ago(iso: string, now: number) {
  const m = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
}

export default function LiveWaves() {
  // null = still loading; [] = empty or failed (both show the CTA, never an error).
  const [waves, setWaves] = useState<Wave[] | null>(null);
  // Set from effects only: reading the clock during render breaks prerendering.
  const [now, setNow] = useState(0);

  useEffect(() => {
    let alive = true;
    supabase
      .from("waves")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(MAX)
      .then(
        ({ data, error }) => {
          if (!alive) return;
          setNow(Date.now());
          setWaves(error ? [] : ((data as Wave[]) ?? []));
        },
        () => alive && setWaves([]),
      );

    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel("waves-live-" + crypto.randomUUID())
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "waves" }, (p) => {
          const w = p.new as Wave;
          setNow(Date.now());
          setWaves((prev) => [w, ...(prev ?? []).filter((x) => x.id !== w.id)].slice(0, MAX));
        })
        .subscribe();
    } catch {
      // Realtime unavailable: the static list still renders.
    }

    const tick = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      alive = false;
      clearInterval(tick);
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  return (
    <section className="grain relative overflow-hidden rounded-[2.5rem] bg-forest mx-4 md:mx-10 p-8 md:p-12 text-white">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-lime opacity-75 animate-ping motion-reduce:animate-none" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime" />
        </span>
        Live
      </div>
      <h2 className="display mt-4 text-4xl md:text-6xl">Waves happening right now</h2>
      <p className="mt-3 max-w-xl text-white/70">
        Every 👋 is a real student saying hi on Bridge Buddies — streamed live with Supabase Realtime.
      </p>

      {waves && waves.length > 0 && (
        <ul className="mt-8 space-y-3" aria-live="polite">
          {waves.map((w) => (
            <li
              key={w.id}
              className="flex items-center justify-between gap-4 rounded-2xl bg-white/10 px-5 py-4 transition-[opacity,translate] duration-500 starting:opacity-0 starting:-translate-y-2 motion-reduce:transition-none"
            >
              <span>
                👋 Someone from <b>{w.from_home || "campus"}</b> waved at a buddy from <b>{w.to_home || "campus"}</b>
              </span>
              <time dateTime={w.created_at} className="shrink-0 text-sm text-white/60">
                {ago(w.created_at, now)}
              </time>
            </li>
          ))}
        </ul>
      )}

      {waves && waves.length === 0 && (
        <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl bg-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p>No waves yet — be the first to say hi 👋</p>
          <Link href="/login" className="rounded-full bg-lime px-6 py-3 font-semibold text-ink">
            Say hi
          </Link>
        </div>
      )}
    </section>
  );
}
