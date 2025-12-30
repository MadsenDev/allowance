export function BucketSkeleton() {
  return (
    <div className="rounded-2xl border border-clay-200 bg-white p-5 shadow-sm animate-pulse">
      <div className="flex items-center justify-between">
        <div className="w-12 h-12 rounded-full bg-clay-200" />
        <div className="h-6 w-20 bg-clay-200 rounded" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-5 w-24 bg-clay-200 rounded" />
        <div className="h-4 w-32 bg-clay-200 rounded" />
      </div>
    </div>
  );
}

export function HistorySkeleton() {
  return (
    <div className="rounded-2xl border border-clay-200 bg-white px-4 py-3 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-clay-200 rounded" />
          <div className="h-3 w-24 bg-clay-200 rounded" />
        </div>
        <div className="h-4 w-16 bg-clay-200 rounded" />
      </div>
    </div>
  );
}

