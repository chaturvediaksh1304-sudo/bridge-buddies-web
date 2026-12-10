// End-to-end evals against the REAL Supabase project.
// Run: node --env-file=.env.local evals/e2e.mjs [baseUrl]
// Proves the product loop (match -> chat -> realtime -> demo reply) and RLS isolation.
// Every check prints PASS/FAIL with the evidence it saw. Exits 1 on any FAIL.
import { createClient } from "@supabase/supabase-js";
import { rankBuddies } from "../lib/match.ts"; // Node 24 strips types natively, same as `npm test`.

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const baseUrl = process.argv[2]?.replace(/\/$/, "");

const missing = [
  !URL_ && "NEXT_PUBLIC_SUPABASE_URL",
  !ANON && "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)",
  !SERVICE && "SUPABASE_SERVICE_ROLE_KEY",
].filter(Boolean);
if (missing.length) {
  console.error(`FAIL env: missing ${missing.join(", ")}. Run \`vercel env pull .env.local\` then \`node --env-file=.env.local evals/e2e.mjs\`.`);
  process.exit(1);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_, SERVICE, opts);
const run = Date.now().toString(36);
const password = `Eval-${run}-pw!9`;
const results = [];
const created = [];
const ctx = {};

async function check(name, fn) {
  try {
    const evidence = await fn();
    results.push(true);
    console.log(`PASS ${name} — ${evidence}`);
  } catch (e) {
    results.push(false);
    console.log(`FAIL ${name} — ${e?.message ?? e}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const within = (ms, p, what) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`timed out after ${ms}ms waiting for ${what}`)), ms))]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Signs a throwaway confirmed user in with the ANON key: everything after this goes through RLS.
async function user(tag) {
  const email = `eval-${tag}-${run}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw new Error(`admin.createUser(${tag}): ${error.message}`);
  created.push(data.user.id);
  const client = createClient(URL_, ANON, opts);
  const { data: s, error: e2 } = await client.auth.signInWithPassword({ email, password });
  if (e2) throw new Error(`signIn(${tag}): ${e2.message}`);
  // No manual realtime.setAuth: the browser app relies on supabase-js passing the session
  // to realtime on its own, so the eval must take that same path or it can mask a broken one.
  assert(s.session, `signIn(${tag}): no session`);
  return { client, uid: data.user.id };
}
async function insertProfile(u, fields) {
  const { data, error } = await u.client.from("profiles").insert({ user_id: u.uid, ...fields }).select().single();
  if (error) throw new Error(`insert profile: ${error.message}`);
  return data;
}
async function openConversation(client, me, them) {
  const [a, b] = me < them ? [me, them] : [them, me];
  const { data, error } = await client.from("conversations").insert({ a, b }).select("id").single();
  if (error) throw new Error(`open conversation: ${error.message}`);
  return data.id;
}

try {
  await check("1 signup: three confirmed users; A (international) and B (domestic) own their profiles via anon key", async () => {
    ctx.A = await user("a");
    ctx.B = await user("b");
    ctx.C = await user("c");
    ctx.pa = await insertProfile(ctx.A, {
      name: `Eval Min-jun ${run}`, home: "Seoul, South Korea", is_international: true,
      languages: ["Korean", "English"], interests: ["Cooking", "Hiking", "Board games"],
      bubbles: ["Homesick", "Introvert", "New to campus"], pace: "chill",
    });
    ctx.pb = await insertProfile(ctx.B, {
      name: `Eval Sam ${run}`, home: "Ann Arbor, Michigan", is_international: false,
      languages: ["English"], interests: ["Cooking", "Hiking", "Board games", "Coffee"],
      bubbles: ["Introvert", "Want more friends"], pace: "chill",
    });
    return `A=${ctx.pa.id} (intl) B=${ctx.pb.id} (domestic), both inserted with user_id=auth.uid()`;
  });

  await check("2 matching: A sees B ranked near the top with concrete WHY reasons", async () => {
    const { data, error } = await ctx.A.client.from("profiles").select("*");
    if (error) throw new Error(error.message);
    const ranked = rankBuddies(ctx.pa, data);
    const i = ranked.findIndex((m) => m.profile.id === ctx.pb.id);
    assert(i >= 0, `B not in A's ranked list (${data.length} profiles readable)`);
    const { reasons, score } = ranked[i];
    assert(reasons.includes("Both into Cooking"), `missing shared-interest reason: ${JSON.stringify(reasons)}`);
    assert(reasons.includes("Knows campus life here"), `missing culture-bridge reason: ${JSON.stringify(reasons)}`);
    assert(i < 3, `B ranked #${i + 1} of ${ranked.length}, expected top 3`);
    return `B ranked #${i + 1}/${ranked.length} score=${score} reasons=${JSON.stringify(reasons)}`;
  });

  await check("3 realtime: B (subscribed before send) receives A's message within 10s", async () => {
    ctx.conv = await openConversation(ctx.A.client, ctx.pa.id, ctx.pb.id);
    let onSubscribed;
    const subscribed = new Promise((r) => (onSubscribed = r));
    const received = new Promise((resolve) => {
      ctx.channel = ctx.B.client
        .channel(`eval-${run}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${ctx.conv}` }, (p) => resolve(p.new))
        .subscribe((status) => status === "SUBSCRIBED" && onSubscribed());
    });
    await within(10000, subscribed, "B's channel to reach SUBSCRIBED");
    await sleep(500); // ponytail: settle time for the server-side postgres_changes binding; raise if flaky.
    const body = `Hi Sam! Want to cook something together? (${run})`;
    const t0 = Date.now();
    const { error } = await ctx.A.client.from("messages").insert({ conversation_id: ctx.conv, sender: ctx.pa.id, body });
    if (error) throw new Error(`A send: ${error.message}`);
    const msg = await within(10000, received, "realtime INSERT on B's channel");
    assert(msg.body === body && msg.sender === ctx.pa.id, `got unexpected row ${JSON.stringify(msg)}`);
    return `conversation=${ctx.conv}, B got message id=${msg.id} in ${Date.now() - t0}ms`;
  });

  await check("3b live waves: a signed-out visitor sees the say-hi as an anonymized wave, but not the chat", async () => {
    const visitor = createClient(URL_, ANON, opts);
    const { data: waves, error } = await visitor.from("waves").select("*").eq("conversation_id", ctx.conv);
    if (error) throw new Error(`anon read waves: ${error.message}`);
    assert(waves.length === 1, `expected 1 wave for the A–B conversation, got ${waves.length}`);
    const w = waves[0];
    assert(w.from_home === "Seoul, South Korea" && w.to_home === "Ann Arbor, Michigan", `wrong direction/homes: ${JSON.stringify(w)}`);
    assert(!JSON.stringify(w).includes("Eval"), "wave leaks a name");
    const { data: convs } = await visitor.from("conversations").select("id").eq("id", ctx.conv);
    assert((convs ?? []).length === 0, "anon can read the private conversation");
    return `anon sees wave ${w.from_home} → ${w.to_home}; anon sees 0 conversations`;
  });

  await check("4 RLS: C cannot create a demo profile", async () => {
    const { error } = await ctx.C.client.from("profiles").insert({ user_id: ctx.C.uid, name: `Eval Fake ${run}`, is_demo: true });
    assert(error, "insert with is_demo=true SUCCEEDED — anyone could impersonate an auto-replying demo buddy");
    ctx.pc = await insertProfile(ctx.C, { name: `Eval Outsider ${run}`, interests: ["Cooking"] });
    return `rejected: "${error.message}"; plain profile for C then inserted fine`;
  });

  await check("5 RLS: C (signed in, has profile) cannot read A–B conversation or messages", async () => {
    const conv = await ctx.C.client.from("conversations").select("*").eq("id", ctx.conv);
    const msgs = await ctx.C.client.from("messages").select("*").eq("conversation_id", ctx.conv);
    assert(!conv.error && conv.data.length === 0, `C saw conversation: ${JSON.stringify(conv.data ?? conv.error)}`);
    assert(!msgs.error && msgs.data.length === 0, `C saw ${msgs.data?.length} messages: ${JSON.stringify(msgs.data ?? msgs.error)}`);
    const own = await ctx.A.client.from("messages").select("id").eq("conversation_id", ctx.conv);
    assert(own.data?.length > 0, "control failed: A cannot read its own messages either, so this proves nothing");
    return `C sees 0 conversations / 0 messages; A (member) sees ${own.data.length} message(s)`;
  });

  await check("6 RLS: C cannot post into A–B conversation (as self or spoofing A)", async () => {
    const self = await ctx.C.client.from("messages").insert({ conversation_id: ctx.conv, sender: ctx.pc.id, body: "intruder" });
    const spoof = await ctx.C.client.from("messages").insert({ conversation_id: ctx.conv, sender: ctx.pa.id, body: "spoofed" });
    assert(self.error, "C inserted a message into a conversation it is not part of");
    assert(spoof.error, "C inserted a message pretending to be A");
    const { data } = await admin.from("messages").select("id").eq("conversation_id", ctx.conv).in("body", ["intruder", "spoofed"]);
    assert(data.length === 0, `${data.length} intruder rows actually landed in the DB`);
    return `both rejected ("${self.error.message}"), 0 intruder rows in DB`;
  });

  await check("7 demo trigger: messaging a demo buddy gets a reply within 5s", async () => {
    const { data: demo, error } = await ctx.A.client.from("profiles").select("id,name").eq("is_demo", true).limit(1).maybeSingle();
    assert(!error && demo, `no demo profile readable (${error?.message ?? "seed rows missing — run scripts/apply-schema.mjs"})`);
    const conv = await openConversation(ctx.A.client, ctx.pa.id, demo.id);
    const sent = await ctx.A.client.from("messages").insert({ conversation_id: conv, sender: ctx.pa.id, body: "Hi! Coffee sometime?" });
    if (sent.error) throw new Error(`A send: ${sent.error.message}`);
    const t0 = Date.now();
    while (Date.now() - t0 < 5000) {
      const { data } = await ctx.A.client.from("messages").select("body").eq("conversation_id", conv).eq("sender", demo.id);
      if (data?.length) return `${demo.name} replied in ${Date.now() - t0}ms: "${data[0].body}"`;
      await sleep(300);
    }
    throw new Error(`no reply from ${demo.name} within 5s`);
  });

  if (baseUrl) {
    await check(`8a deploy: ${baseUrl} serves the real app title`, async () => {
      const html = await (await fetch(baseUrl)).text();
      const title = html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? "(no <title>)";
      assert(title.startsWith("Bridge Buddies"), `title is "${title}"`);
      return `title="${title}"`;
    });
    await check(`8b deploy: POST /api/signup rejects a bad password with 400`, async () => {
      const res = await fetch(`${baseUrl}/api/signup`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: `eval-bad-${run}@example.com`, password: "1" }),
      });
      const text = await res.text();
      assert(res.status === 400, `status ${res.status}: ${text.slice(0, 200)}`);
      return `400: ${text.slice(0, 120)}`;
    });
    await check(`8c deploy: POST /api/signup creates a user who can sign in (service key is set)`, async () => {
      const email = `eval-deploy-${run}@example.com`;
      const res = await fetch(`${baseUrl}/api/signup`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const text = await res.text();
      assert(res.ok, `status ${res.status}: ${text.slice(0, 200)}`);
      const { data, error } = await createClient(URL_, ANON, opts).auth.signInWithPassword({ email, password });
      if (data?.user) created.push(data.user.id);
      assert(!error, `signup returned ${res.status} but sign-in failed: ${error?.message}`);
      return `${res.status}, signed in as ${data.user.id}`;
    });
    await check(`8d deploy: client bundle has this Supabase URL inlined (env was set at build time)`, async () => {
      // NEXT_PUBLIC_* are baked in at build: env added after the last deploy means every page fails in the browser.
      const host = new URL(URL_).host;
      const html = await (await fetch(`${baseUrl}/login`)).text();
      const chunks = [...new Set(html.match(/\/_next\/static\/[\w\-./~]+?\.js/g) ?? [])];
      for (const c of chunks) if ((await (await fetch(baseUrl + c)).text()).includes(host)) return `${host} found in ${c}`;
      throw new Error(`${host} not in any of ${chunks.length} chunks; set the env on Vercel and redeploy`);
    });
  } else {
    console.log("SKIP 8 deploy checks — pass a baseUrl to run them");
  }
} finally {
  if (ctx.channel) await ctx.B.client.removeChannel(ctx.channel);
  for (const id of created) {
    const { error } = await admin.auth.admin.deleteUser(id); // cascades profiles -> conversations -> messages
    if (error) console.log(`WARN cleanup: could not delete user ${id}: ${error.message}`);
  }
  console.log(`cleanup: deleted ${created.length} eval user(s)`);
}

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
