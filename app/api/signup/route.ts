import { createClient } from "@supabase/supabase-js";

// Server-only: creates a pre-confirmed user so sign-up works even with email confirmation on.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8 || password.length > 72)
    return Response.json({ error: "Password must be 8 to 72 characters." }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey)
    return Response.json({ error: "Sign-up is not configured yet." }, { status: 500 });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    if (/already (been )?registered|already exists/i.test(error.message) || error.code === "email_exists")
      return Response.json({ error: "That email already has an account. Try signing in." }, { status: 409 });
    return Response.json({ error: "Could not create your account. Please try again." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
