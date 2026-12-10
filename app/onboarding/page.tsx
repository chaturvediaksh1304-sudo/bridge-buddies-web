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
    "w-full rounded-2xl bg-card-soft px-4 py-3 placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark";

  return (
    <>
      {existing && <Nav />}
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="font-serif text-3xl">{existing ? "Your profile" : "Tell us about you"}</h1>
        <p className="mb-6 text-ink/70">A few taps. We use this to find people you&apos;ll feel easy around.</p>

        {loading ? (
          <p className="rounded-3xl bg-card p-6 backdrop-blur" aria-live="polite">Loading…</p>
        ) : loadError ? (
          <p role="alert" className="rounded-3xl bg-card p-6 backdrop-blur">{loadError}</p>
        ) : (
          <form onSubmit={save} className="space-y-6 rounded-3xl bg-card p-6 shadow-sm backdrop-blur">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
              <input id="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)}
                className={field} placeholder="What friends call you" />
            </div>
            <div>
              <label htmlFor="home" className="mb-1 block text-sm font-medium">Where you&apos;re from</label>
              <input id="home" value={home} onChange={(e) => setHome(e.target.value)}
                className={field} placeholder="e.g. Mumbai, India" />
            </div>
            <label className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium">I&apos;m an international student</span>
              <input type="checkbox" checked={isInternational} onChange={(e) => setIsInternational(e.target.checked)}
                className="size-5 accent-olive" />
            </label>

            <TagPicker label="Languages" options={LANGUAGES} value={languages} onChange={setLanguages} />
            <TagPicker label="Interests" options={INTERESTS} value={interests} onChange={setInterests} />
            <TagPicker label="Comfort bubbles" options={BUBBLES} value={bubbles} onChange={setBubbles} />

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Social pace</legend>
              <div className="grid grid-cols-2 gap-1 rounded-full bg-card-soft p-1">
                {(["chill", "social"] as const).map((p) => (
                  <button key={p} type="button" aria-pressed={pace === p} onClick={() => setPace(p)}
                    className={`rounded-full py-2 text-sm font-medium capitalize focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark ${
                      pace === p ? "bg-olive text-white" : "text-ink"
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="bio" className="mb-1 block text-sm font-medium">Short bio</label>
              <textarea id="bio" rows={3} maxLength={280} value={bio} onChange={(e) => setBio(e.target.value)}
                className={`${field} resize-none`} placeholder="Something low-key: what a good hangout looks like for you" />
              <p className="mt-1 text-right text-xs text-ink/60" aria-live="polite">{bio.length}/280</p>
            </div>

            {error && <p role="alert" className="rounded-2xl bg-card-soft px-4 py-2 text-sm">{error}</p>}

            <button type="submit" disabled={saving}
              className="w-full rounded-full bg-olive py-3 font-medium text-white transition hover:bg-olive-dark disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark focus-visible:ring-offset-2">
              {saving ? "Saving…" : existing ? "Save changes" : "Find my buddies"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}
