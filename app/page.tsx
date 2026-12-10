"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const steps = [
  { title: "Pick your comfort bubbles", body: "Introvert, homesick, new to campus — plus your interests, languages and pace." },
  { title: "See why you match", body: "Buddies are ranked with the reasons spelled out, not a mystery score." },
  { title: "Say hi, meet in person", body: "Start with a chat, then grab a coffee or a walk when it feels right." },
];

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSignedIn(!!data.session))
      .catch(() => {}); // no DB/env yet: stay on the signed-out CTA
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-12 md:max-w-2xl">
      <p className="text-sm font-medium uppercase tracking-widest text-olive-dark">Bridge Buddies</p>
      <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">
        Meet someone you&rsquo;re actually comfortable with.
      </h1>
      <p className="mt-5 text-lg text-ink/80">
        A low-pressure way for international and domestic students to find a campus buddy — matched on
        interests, languages and comfort level, then meet in person.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={signedIn ? "/buddies" : "/login"}
          className="rounded-full bg-olive px-7 py-3 font-medium text-white shadow-sm transition-colors hover:bg-olive-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark focus-visible:ring-offset-2"
        >
          Find my buddy
        </Link>
        <a
          href="#how"
          className="rounded-full bg-card px-7 py-3 font-medium backdrop-blur transition-colors hover:bg-card-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark"
        >
          How it works
        </a>
      </div>

      <section id="how" aria-labelledby="how-title" className="mt-14 scroll-mt-8">
        <h2 id="how-title" className="font-serif text-3xl">How it works</h2>
        <ol className="mt-5 grid gap-3 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-3xl bg-card p-5 backdrop-blur">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-olive text-sm font-semibold text-white">
                {i + 1}
              </span>
              <h3 className="mt-3 font-serif text-xl">{s.title}</h3>
              <p className="mt-1 text-sm text-ink/75">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto pt-14 text-center text-xs text-ink/60">
        Built on Supabase Auth · Postgres · Realtime
      </footer>
    </main>
  );
}
