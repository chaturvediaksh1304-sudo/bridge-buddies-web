import { test } from "node:test";
import assert from "node:assert/strict";
import { rankBuddies } from "./match.ts";
import type { Profile } from "./types.ts";

const p = (over: Partial<Profile>): Profile => ({
  id: crypto.randomUUID(), user_id: null, name: "X", home: "", is_international: false,
  languages: [], interests: [], bubbles: [], pace: "chill", bio: "", is_demo: false, ...over,
});

test("excludes me and zero-score profiles", () => {
  const me = p({ pace: "social" });
  assert.deepEqual(rankBuddies(me, [me, p({ pace: "chill" })]), []);
});

test("cross-culture comfort beats a single shared hobby", () => {
  const me = p({ interests: ["Music"], bubbles: ["Introvert"] });
  const hobby = p({ name: "Hobby", interests: ["music"], pace: "social" });
  const bridge = p({ name: "Bridge", is_international: true, bubbles: ["Introvert"], pace: "chill" });
  const ranked = rankBuddies(me, [hobby, bridge]);
  assert.deepEqual(ranked.map((m) => m.profile.name), ["Bridge", "Hobby"]);
  assert.ok(ranked[0].reasons.includes("Both introvert"));
});
