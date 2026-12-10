# Bridge Buddies

University students are surrounded by thousands of people and still have no comfortable way to
actually meet one of them. Clubs are loud, parties are a lot, and "just talk to someone" is easy
advice to give. For international students it's doubly hard: a new country, a new language register,
and no friends-of-friends to borrow. Bridge Buddies pairs students — especially international with
domestic — for low-pressure, in-person connection based on shared interests, languages, comfort
"bubbles" (Introvert, Homesick, New to campus…) and social pace.

## How it works

1. **Sign up** and build your profile on one screen: where you're from, languages, interests, bubbles, chill or social.
2. **See ranked buddies**, each with the reasons you match ("Both into Cooking", "Both homesick", "Knows campus life here").
3. **Say hi** opens a chat; messages arrive in realtime.
4. Seeded **demo buddies** reply automatically, so a solo demo shows the whole loop.

Routes: `/` landing · `/login` · `/onboarding` (create/edit profile) · `/buddies` · `/chats` · `/chats/[id]`.

## Supabase features used

| Feature | What it does here | Where |
|---|---|---|
| Auth | Email/password accounts; the session lives in the browser client | `lib/supabase.ts`, `app/login/` |
| Postgres + RLS | Profiles readable by signed-in users; conversations and messages readable/writable **only by their two members**; nobody can create a demo profile | `supabase/schema.sql` |
| Realtime | `messages` is in the `supabase_realtime` publication; the thread subscribes to inserts | `supabase/schema.sql`, `app/chats/[id]/` |
| DB trigger | `demo_reply` inserts a reply when someone messages a demo buddy | `supabase/schema.sql` |

## How matching ranks

`lib/match.ts` scores comfort and culture-bridging as heavily as hobbies — the goal is someone you'd
actually be comfortable meeting, not the most overlap:

- shared interest ×3, shared language ×2, shared bubble ×2
- +3 when one of you is international and the other isn't (the "bridge")
- +1 for the same pace

Zero-score profiles are dropped, and every point comes with a human-readable reason.

## Run locally

```bash
npm install
vercel env pull .env.local                            # Supabase URL/keys from the Vercel integration
node --env-file=.env.local scripts/apply-schema.mjs   # or paste supabase/schema.sql into the SQL editor
npm run dev
```

## Evals

```bash
npm test                                                         # matching unit tests
node --env-file=.env.local evals/e2e.mjs [https://<deploy-url>]  # real Supabase: auth, matching, realtime, RLS, demo trigger
```

The e2e eval creates throwaway users, proves an outsider can't read or post into someone else's
chat, measures realtime delivery and the demo reply, then deletes everything it created. How to read
its output (and what it doesn't prove): `.claude/skills/bridge-buddies-evals/SKILL.md`.

---

Built during Supabase Builder Day NYC, 10 Dec 2026.
