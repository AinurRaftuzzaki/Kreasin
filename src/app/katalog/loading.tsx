export default function KatalogLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8 space-y-2">
        <div className="h-9 w-56 animate-pulse rounded-lg bg-zinc-200" />
        <div className="h-5 w-96 animate-pulse rounded-lg bg-zinc-200" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-96 animate-pulse rounded-2xl bg-zinc-200"
          />
        ))}
      </div>
    </main>
  );
}
