"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const links = [
  { href: "/buddies", label: "Buddies" },
  { href: "/chats", label: "Chats" },
  { href: "/onboarding", label: "Profile" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  const item =
    "rounded-xl px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink";

  return (
    <nav aria-label="Main" className="sticky top-3 z-10 mx-auto w-full max-w-2xl px-4">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-white/90 p-1.5 shadow-sm backdrop-blur">
        <Link
          href="/buddies"
          className="flex items-center gap-2 rounded-xl px-2 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-forest text-xs font-semibold text-lime">
            bb
          </span>
          <span className="display hidden text-base sm:inline">bridge buddies</span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${item} ${active ? "bg-ink text-white" : "text-ink hover:bg-paper"}`}
              >
                {label}
              </Link>
            );
          })}
          <button type="button" onClick={signOut} className={`${item} text-muted hover:text-ink`}>
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
