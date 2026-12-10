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
    "rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-olive-dark";

  return (
    <nav aria-label="Main" className="sticky top-0 z-10 mx-auto w-full max-w-md px-4 pt-4">
      <div className="flex items-center justify-between gap-1 rounded-full bg-card p-1 backdrop-blur shadow-sm">
        {links.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`${item} ${active ? "bg-olive text-white" : "text-ink hover:bg-card-soft"}`}
            >
              {label}
            </Link>
          );
        })}
        <button type="button" onClick={signOut} className={`${item} text-ink/70 hover:bg-card-soft`}>
          Sign out
        </button>
      </div>
    </nav>
  );
}
