"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import HeroArt from "@/components/HeroArt";
import LifeScenes from "@/components/LifeScenes";
import LiveWaves from "@/components/LiveWaves";
import ConnectBento from "@/components/ConnectBento";
import ClickSpark from "@/components/reactbits/ClickSpark";
import Magnet from "@/components/reactbits/Magnet";
import SpotlightCard from "@/components/reactbits/SpotlightCard";

const steps = [
  { title: "Pick your comfort bubbles", body: "Introvert, homesick, new to campus — plus your interests, languages and pace." },
  { title: "See why you match", body: "Buddies are ranked with the reasons spelled out, not a mystery score." },
  { title: "Say hi, meet in person", body: "Start with a chat, then grab a coffee or a walk when it feels right." },
];

const stepChips = ["Pick your bubbles", "See why you match", "Say hi, meet up"];

const features = [
  { title: "Comfort bubbles", body: "Tell us how you like to meet — quiet, homesick, new in town — and we match the vibe.", tint: "bg-sky" },
  { title: "Why you match, spelled out", body: "Shared interests and languages shown up front, never a mystery score.", tint: "bg-lime" },
  { title: "Realtime chat", body: "Say hi and plan a meetup — messages land instantly.", tint: "bg-peach" },
];

const focus = "focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2";
const lift = "transition motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none";

function Mark() {
  return (
    <span aria-hidden="true" className="relative inline-block h-7 w-9">
      <span className="absolute left-0 top-0.5 h-6 w-6 rounded-lg bg-sky" />
      <span className="absolute right-0 top-0.5 h-6 w-6 rounded-lg bg-peach mix-blend-multiply" />
    </span>
  );
}

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSignedIn(!!data.session))
      .catch(() => {}); // no DB/env yet: stay on the signed-out CTA
  }, []);

  const ctaHref = signedIn ? "/buddies" : "/login";

  return (
    <ClickSpark sparkColor={["#D4E21B", "#8EDBF5", "#FFB38A"]} sparkCount={10} sparkRadius={28} className="flex flex-1 flex-col">
    <main className="flex w-full flex-1 flex-col bg-white">
      <section className="grain bg-forest pb-28 text-white md:min-h-[80vh] md:pb-36">
        <div className="px-4 pt-4 md:px-6 md:pt-6">
          <nav
            aria-label="Main"
            className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-line bg-white px-3 py-2.5 text-ink shadow-sm md:px-4"
          >
            <Link href="/" className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-1 font-display text-base font-semibold tracking-tight md:text-lg ${focus}`}>
              <Mark />
              bridge buddies
            </Link>
            <div className="flex items-center gap-0.5 md:gap-3">
              <Link href="/login" className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium hover:bg-paper md:px-3 ${focus}`}>
                Log in
              </Link>
              <Link href={ctaHref} className={`whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-sm font-medium text-white hover:bg-ink/85 md:px-4 ${focus}`}>
                Find my buddy
              </Link>
            </div>
          </nav>
        </div>

        <div className="mt-6 w-full md:mt-4">
          <HeroArt />
        </div>
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mt-8 grid items-end gap-8 md:mt-10 md:grid-cols-[1.5fr_1fr] md:gap-12">
            <h1 className="display text-[clamp(3rem,9vw,5.5rem)]">Meet someone you&rsquo;re actually comfortable with.</h1>
            <div>
              <p className="text-lg text-white/80">
                A low-pressure way for international and domestic students to find a campus buddy — matched on
                interests, languages and comfort level, then meet in person.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Magnet padding={60} magnetStrength={4}>
                  <Link href={ctaHref} className={`inline-block rounded-xl bg-white px-5 py-3 font-medium text-ink ${lift} ${focus}`}>
                    Find my buddy →
                  </Link>
                </Magnet>
                <Magnet padding={60} magnetStrength={4}>
                  <a href="#how" className={`inline-block rounded-xl bg-lime px-5 py-3 font-medium text-ink ${lift} ${focus}`}>
                    How it works →
                  </a>
                </Magnet>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Highlights" className="relative z-10 mx-4 -mt-16 rounded-[3rem] bg-paper p-4 md:mx-10 md:p-8">
        <ul className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {features.map((f) => (
            <li key={f.title} className={lift}>
              <SpotlightCard theme="light" spotlightColor="rgba(142, 219, 245, 0.55)" className="h-full rounded-2xl border border-line p-6 shadow-sm">
                <span aria-hidden="true" className={`block h-10 w-10 rounded-xl ${f.tint}`} />
                <h2 className="display mt-5 text-2xl">{f.title}</h2>
                <p className="mt-2 text-muted">{f.body}</p>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </section>

      <section id="how" aria-labelledby="how-title" className="reveal mx-auto w-full max-w-6xl scroll-mt-8 px-4 py-20 md:px-6 md:py-28">
        <div className="text-center">
          <h2 id="how-title" className="display text-5xl md:text-6xl">Three steps to a real hangout</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">No swiping, no pressure. Just someone on campus who gets it.</p>
        </div>
        <div aria-hidden="true" className="mt-8 flex flex-wrap justify-center gap-2">
          {stepChips.map((chip, i) => (
            <span key={chip} className={`rounded-xl px-3 py-1.5 text-sm ${i === 0 ? "bg-sky text-ink" : "bg-paper"}`}>
              {i + 1} {chip}
            </span>
          ))}
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className={`rounded-2xl border border-line bg-white p-6 shadow-sm ${lift}`}>
              <span className="display flex h-12 w-12 items-center justify-center rounded-2xl bg-paper text-2xl">{i + 1}</span>
              <h3 className="display mt-5 text-2xl">{s.title}</h3>
              <p className="mt-2 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="reveal">
        <LifeScenes />
      </div>

      <div className="reveal">
        <ConnectBento />
      </div>

      <section className="px-4 md:px-10">
        <div className="reveal mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-[2.5rem] bg-lime px-6 py-12 text-ink md:flex-row md:items-center md:justify-between md:px-12 md:py-16">
          <p className="display max-w-2xl text-4xl md:text-6xl">Your campus buddy is one tap away.</p>
          <Link href={ctaHref} className={`shrink-0 rounded-xl bg-ink px-5 py-3 font-medium text-white ${lift} ${focus}`}>
            Find my buddy →
          </Link>
        </div>
      </section>

      <div className="reveal mt-10">
        <LiveWaves />
      </div>

      <footer className="mt-auto px-4 py-10 text-center text-xs text-muted">
        Built on Supabase Auth · Postgres · Realtime — Supabase Builder Day NYC 2026
      </footer>
    </main>
    </ClickSpark>
  );
}
