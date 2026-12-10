"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Nav from "@/components/Nav";
import TagPicker from "@/components/TagPicker";
import { supabase } from "@/lib/supabase";
import { BUBBLES, INTERESTS, LANGUAGES, type Pace, type Profile } from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [existing, setExisting] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [home, setHome] = useState("");
  const [isInternational, setIsInternational] = useState(false);
  const [languages, setLanguages] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [bubbles, setBubbles] = useState<string[]>([]);
  const [pace, setPace] = useState<Pace>("chill");
  const [bio, setBio] = useState("");

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.replace("/login");
      setUserId(session.user.id);
      const { data, error } = await supabase
        .from("profiles").select("*").eq("user_id", session.user.id).maybeSingle<Profile>();
      if (error) setLoadError("Couldn't load your profile. Refresh to try again.");
      else if (data) {
        setExisting(data);
        setName(data.name);
        setHome(data.home);
        setIsInternational(data.is_international);
        setLanguages(data.languages);
        setInterests(data.interests);
        setBubbles(data.bubbles);
        setPace(data.pace);
        setBio(data.bio);
      }
      setLoading(false);
    })();
  }, [router]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    if (!name.trim()) return setError("Please add your name.");
    setError("");
    setSaving(true);
    const fields = {
      name: name.trim().slice(0, 60), home: home.trim(), is_international: isInternational,
      languages, interests, bubbles, pace, bio: bio.slice(0, 280),
    };
    const { error } = existing
      ? await supabase.from("profiles").update(fields).eq("id", existing.id)
      : await supabase.from("profiles").insert({ ...fields, user_id: userId });
    if (error) {
      setError("Couldn't save your profile. Please try again.");
      setSaving(false);
      return;
    }
    router.replace("/buddies");
  }

  const field =
    "w-full rounded-xl border border-line bg-paper px-4 py-3 placeholder:text-muted transition-colors focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ink";
  const card = "rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6";
  const paces = { chill: "Small groups, quiet plans", social: "Bigger hangouts, more plans" } as const;

  return (
    <>
      {existing && <Nav />}
      <main className="mx-auto w-full max-w-2xl px-4 py-10 md:py-14">
        <h1 className="display text-[clamp(2.5rem,7vw,4rem)]">{existing ? "Your profile" : "Tell us about you"}</h1>
        <p className="mt-3 mb-8 text-lg text-muted">A few taps. We use this to find people you&apos;ll feel easy around.</p>

        {loading ? (
          <p className={card} aria-live="polite">Loading…</p>
        ) : loadError ? (
          <p role="alert" className={card}>{loadError}</p>
        ) : (
          <form onSubmit={save} className="space-y-4 rounded-[2rem] bg-paper p-3 md:rounded-[2.5rem] md:p-5">
            <section className={`${card} space-y-4`}>
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Name</label>
                <input id="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)}
                  className={field} placeholder="What friends call you" />
              </div>
              <div>
                <label htmlFor="home" className="mb-1.5 block text-sm font-semibold">Where you&apos;re from</label>
                <input id="home" value={home} onChange={(e) => setHome(e.target.value)}
                  className={field} placeholder="e.g. Mumbai, India" />
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-paper px-4 py-3">
                <span className="text-sm font-medium">I&apos;m an international student</span>
                <input type="checkbox" checked={isInternational} onChange={(e) => setIsInternational(e.target.checked)}
                  className="peer sr-only" />
                <span aria-hidden
                  className="relative h-6 w-11 shrink-0 rounded-full bg-ink/15 transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-forest peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ink motion-reduce:transition-none motion-reduce:after:transition-none" />
              </label>
            </section>

            <section className={card}>
              <TagPicker label="Languages" options={LANGUAGES} value={languages} onChange={setLanguages} />
            </section>
            <section className={card}>
              <TagPicker label="Interests" options={INTERESTS} value={interests} onChange={setInterests} />
            </section>
            <section className={card}>
              <TagPicker label="Comfort bubbles" options={BUBBLES} value={bubbles} onChange={setBubbles} />
            </section>

            <section className={card}>
              <fieldset>
                <legend className="mb-3 text-sm font-semibold">Social pace</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["chill", "social"] as const).map((p) => (
                    <button key={p} type="button" aria-pressed={pace === p} onClick={() => setPace(p)}
                      className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        pace === p ? "border-transparent bg-sky text-ink" : "border-line bg-paper text-ink"
                      }`}>
                      <span className="display block text-2xl capitalize">{p}</span>
                      <span className="mt-1 block text-sm text-ink/70">{paces[p]}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </section>

            <section className={card}>
              <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold">Short bio</label>
              <textarea id="bio" rows={3} maxLength={280} value={bio} onChange={(e) => setBio(e.target.value)}
                className={`${field} resize-none`} placeholder="Something low-key: what a good hangout looks like for you" />
              <p className="mt-1 text-right text-xs text-muted" aria-live="polite">{bio.length}/280</p>
            </section>

            {error && <p role="alert" className="rounded-xl bg-peach/40 px-4 py-2 text-sm text-ink">{error}</p>}

            <div className="sticky bottom-3 z-10 md:static">
              <button type="submit" disabled={saving}
                className="w-full rounded-xl bg-lime px-5 py-4 font-medium text-ink shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
                {saving ? "Saving…" : existing ? "Save changes" : "Find my buddies"}
                {!saving && <span aria-hidden> →</span>}
              </button>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
