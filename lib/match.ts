import type { Profile } from "./types";

export type Match = { profile: Profile; score: number; reasons: string[] };

const shared = (x: string[], y: string[]) => {
  const ys = new Set(y.map((s) => s.toLowerCase()));
  return x.filter((s) => ys.has(s.toLowerCase()));
};

// Ranks buddies for `me`. Comfort and culture-bridging weigh as much as interests:
// the point is someone you'd actually be comfortable meeting, not the most overlap.
export function rankBuddies(me: Profile, others: Profile[]): Match[] {
  return others
    .filter((p) => p.id !== me.id)
    .map((p) => {
      const interests = shared(me.interests, p.interests);
      const languages = shared(me.languages, p.languages);
      const bubbles = shared(me.bubbles, p.bubbles);
      const bridge = me.is_international !== p.is_international;
      const samePace = me.pace === p.pace;
      const score = interests.length * 3 + languages.length * 2 + bubbles.length * 2 + (bridge ? 3 : 0) + (samePace ? 1 : 0);
      const reasons = [
        ...interests.map((s) => `Both into ${s}`),
        ...languages.map((s) => `Both speak ${s}`),
        ...bubbles.map((s) => `Both ${s.toLowerCase()}`),
        ...(bridge ? [p.is_international ? `From ${p.home || "abroad"}` : "Knows campus life here"] : []),
        ...(samePace ? [p.pace === "chill" ? "Same chill pace" : "Same social pace"] : []),
      ];
      return { profile: p, score, reasons };
    })
    .filter((m) => m.score > 0)
    .sort((x, y) => y.score - x.score || x.profile.name.localeCompare(y.profile.name));
}
