// Applies supabase/schema.sql (idempotent). Run: node --env-file=.env.local scripts/apply-schema.mjs
import { readFileSync } from "node:fs";

const raw = process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
const cmd = `psql "$POSTGRES_URL_NON_POOLING" -v ON_ERROR_STOP=1 -f supabase/schema.sql`;
if (!raw) {
  console.error(`Missing POSTGRES_URL_NON_POOLING / POSTGRES_URL. Run \`vercel env pull .env.local\`, or paste supabase/schema.sql into the Supabase SQL editor.`);
  process.exit(1);
}

let pg;
try {
  pg = (await import("pg")).default;
} catch {
  console.log(`"pg" is not installed. Either \`npm i -D pg\` and re-run, or run:\n  ${cmd}`);
  process.exit(1);
}

// Supabase's sslmode=require makes pg verify the cert chain and fail; keep TLS, skip verification.
const url = new URL(raw);
url.searchParams.delete("sslmode");
const client = new pg.Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8"));
  console.log("schema applied");
} finally {
  await client.end();
}
