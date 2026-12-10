// Suspense boundary for the thread: useParams/usePathname only resolve at request time.
export default function Loading() {
  return <p className="mx-auto w-full max-w-md px-4 py-8 text-ink/60">Loading chat…</p>;
}
