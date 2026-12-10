---
name: bridge-buddies-evals
description: Run and read the Bridge Buddies evals — unit tests for matching plus an end-to-end run against the real Supabase project (auth, RLS, realtime chat, demo auto-reply, deployed page). Use after any change to supabase/schema.sql, auth/signup, chat, or lib/match.ts, and before every deploy.
---

# Bridge Buddies evals

Recurring checks turned into evals, so "it works" is measured, not claimed.

## When to run

- After any change to `supabase/schema.sql` (tables, RLS, trigger, realtime publication).
- After any change to auth/signup, onboarding, chat, or `lib/match.ts`.
- Before deploying, and once more against the deploy URL after it is live.

## Commands

From the repo root:

```bash
npm test                                                     # matching unit tests (lib/**/*.test.ts), no network
vercel env pull .env.local                                   # once: Supabase URL + keys
node --env-file=.env.local scripts/apply-schema.mjs          # only if the schema changed
node --env-file=.env.local evals/e2e.mjs                     # DB-level end-to-end
node --env-file=.env.local evals/e2e.mjs https://<deploy-url> # plus deployed-app checks
```

The e2e run creates three throwaway confirmed users (`eval-*@example.com`) and deletes them in
`finally`, which cascades their profiles, conversations and messages. If it says `WARN cleanup`,
delete those users in the Supabase dashboard.

## Read the evals, not just the exit code

Graders can fail good work and pass bad work. Read every evidence line after PASS/FAIL:
a PASS with a 9s realtime latency, or a match ranked #3 with only a pace reason, is a warning
even though the exit code is 0. A FAIL on a missing env var says nothing about the code.

| Check | Proves | Does NOT prove |
|---|---|---|
| 1 signup | Admin-created users can sign in with the anon key and insert their own profile under RLS | The `/login` or `/onboarding` UI works; email confirmation flow |
| 2 matching | Real rows through the real `rankBuddies`: B surfaces in A's top 3 with shared-interest and culture-bridge reasons | That the ranking is *good* for real students, or that `/buddies` renders the reasons |
| 3 realtime | B, subscribed before the send, receives A's message over Realtime within 10s, respecting RLS, using supabase-js's own session-to-realtime auth (same path as the app, no manual `setAuth`) | The chat UI subscribes correctly, dedupes, or scrolls; reconnect after sleep |
| 4 RLS demo | Nobody can mint an `is_demo` profile (which would auto-reply) | Update-path abuse beyond the policy's `with check` |
| 5 RLS read | A signed-in outsider with a profile sees 0 rows of someone else's conversation (with a member-side control so "0 rows" isn't just a broken query) | Profiles are private — they are readable by any signed-in user by design |
| 6 RLS write | Outsider can't post into a conversation, as self or spoofing a member; verified with the service role that no row landed | Rate limiting or spam |
| 7 demo trigger | A solo demo works: messaging a seeded demo buddy produces a DB-side reply within 5s | That the reply shows up live in the UI |
| 8a title | Deployed HTML has the real `<title>` starting "Bridge Buddies", not the template | Visual quality, layout, fonts, contrast |
| 8b signup API | `POST /api/signup` rejects a bad password with 400 | Error copy shown to users |
| 8c signup works | A valid `POST /api/signup` returns 2xx and that user can sign in, so the service key is set on the deploy | The `/login` form itself |
| 8d env baked in | The Supabase host is inlined in the deployed client bundle (`NEXT_PUBLIC_*` are fixed at build time; env added after a deploy needs a redeploy) | That the key is valid |

Not covered anywhere: visual quality, mobile layout, accessibility, copy tone. Check those by
opening the deploy on a phone-width viewport and walking land → sign up → profile → buddies → chat.
