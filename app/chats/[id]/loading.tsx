// Suspense boundary for the thread: useParams/usePathname only resolve at request time.
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-4" aria-busy="true">
      <p className="sr-only">Loading chat…</p>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="h-8 w-28 rounded-xl bg-paper" />
        <div className="mt-4 flex items-center gap-4 border-b border-line pb-4">
          <div className="h-14 w-14 rounded-2xl bg-paper" />
          <div className="space-y-2">
            <div className="h-7 w-40 rounded-xl bg-paper" />
            <div className="h-4 w-24 rounded-xl bg-paper" />
          </div>
        </div>
        <div className="mt-6 space-y-2">
          <div className="h-10 w-3/5 rounded-2xl rounded-bl-md bg-paper" />
          <div className="ml-auto h-10 w-1/2 rounded-2xl rounded-br-md bg-ink/10" />
          <div className="h-10 w-2/5 rounded-2xl rounded-bl-md bg-paper" />
        </div>
      </div>
    </div>
  );
}
