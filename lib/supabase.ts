import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client. Session lives in localStorage; every page is a client component.
export const supabase = createClient(url, key);

export async function myProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
  return data;
}

// Conversation rows store the pair ordered (a < b) so each pair has exactly one.
export async function openConversation(me: string, them: string) {
  const [a, b] = me < them ? [me, them] : [them, me];
  const existing = await supabase.from("conversations").select("id").eq("a", a).eq("b", b).maybeSingle();
  if (existing.data) return existing.data.id as string;
  const { data, error } = await supabase.from("conversations").insert({ a, b }).select("id").single();
  if (error) throw error;
  return data.id as string;
}
