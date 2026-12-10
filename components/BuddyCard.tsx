"use client";

import type { Match } from "@/lib/match";

type Props = { match: Match; topScore: number; pending: boolean; onSayHi: () => void };

const AVATAR_BG = ["bg-peach", "bg-sky", "bg-lime"];

// Same first-letter rule as the chat screens, so a buddy keeps one color everywhere.
const avatarBg = (name: string) => AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length];

export default function BuddyCard({ match, topScore, pending, onSayHi }: Props) {
  const { profile: p, score, reasons } = match;
  const strength = Math.round((score / Math.max(topScore, 1)) * 100);

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        <div className="flex items-start gap-4 md:contents">
          <div
            aria-hidden="true"
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-3xl font-semibold text-ink md:h-20 md:w-20 md:text-4xl ${avatarBg(p.name)}`}
          >
            {p.name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{p.name}</h2>
              {p.is_demo && <span className="text-xs text-muted">demo buddy</span>}
            </div>
            {p.home && <p className="text-sm text-muted">{p.home}</p>}
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
              <span className={`rounded-xl px-2.5 py-1 text-ink ${p.is_international ? "bg-sky" : "bg-lime"}`}>
                {p.is_international ? "International" : "Local"}
              </span>
              <span className="rounded-xl bg-paper px-2.5 py-1 capitalize text-ink">{p.pace} pace</span>
            </div>

            {p.bio && <p className="mt-3 text-sm leading-relaxed text-ink">{p.bio}</p>}

            <div className="mt-4">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">Why you match</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {reasons.slice(0, 4).map((r) => (
                  <li key={r} className="rounded-xl bg-sky/40 px-3 py-1.5 text-sm text-ink">
                    {r}
                  </li>
                ))}
              </ul>
            </div>

            <div
              role="meter"
              aria-label="Match strength"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={strength}
              className="mt-4 h-2 overflow-hidden rounded-full bg-paper"
            >
              <div className="h-full rounded-full bg-forest" style={{ width: `${strength}%` }} />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSayHi}
          disabled={pending}
          className="w-full shrink-0 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:opacity-60 md:w-auto md:self-center"
        >
          {pending ? "Opening…" : "Say hi 👋"}
        </button>
      </div>
    </article>
  );
}
