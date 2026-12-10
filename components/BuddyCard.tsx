"use client";

import type { Match } from "@/lib/match";

type Props = { match: Match; topScore: number; pending: boolean; onSayHi: () => void };

export default function BuddyCard({ match, topScore, pending, onSayHi }: Props) {
  const { profile: p, score, reasons } = match;
  const strength = Math.round((score / Math.max(topScore, 1)) * 100);

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm backdrop-blur">
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-serif text-2xl text-ink ${p.is_international ? "bg-cream" : "bg-sage"}`}
        >
          {p.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-xl text-ink">{p.name}</h2>
            {p.is_demo && <span className="text-xs text-ink/50">demo buddy</span>}
          </div>
          {p.home && <p className="text-sm text-ink/70">{p.home}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
            <span className="rounded-full bg-olive-dark px-2.5 py-0.5 text-white">
              {p.is_international ? "International" : "Local"}
            </span>
            <span className="rounded-full bg-card-soft px-2.5 py-0.5 text-ink capitalize ring-1 ring-ink/10">
              {p.pace} pace
            </span>
          </div>
        </div>
      </div>

      {p.bio && <p className="mt-3 text-sm leading-relaxed text-ink/80">{p.bio}</p>}

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-olive-dark">Why you match</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {reasons.slice(0, 4).map((r) => (
            <li key={r} className="rounded-full bg-sage px-3 py-1 text-sm text-ink">
              {r}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div
          role="meter"
          aria-label="Match strength"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={strength}
          className="h-2 flex-1 overflow-hidden rounded-full bg-card-soft ring-1 ring-ink/10"
        >
          <div className="h-full rounded-full bg-olive" style={{ width: `${strength}%` }} />
        </div>
        <button
          type="button"
          onClick={onSayHi}
          disabled={pending}
          className="rounded-full bg-olive px-5 py-2 text-sm font-medium text-white transition hover:bg-olive-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-dark disabled:opacity-60"
        >
          {pending ? "Opening…" : "Say hi 👋"}
        </button>
      </div>
    </article>
  );
}
