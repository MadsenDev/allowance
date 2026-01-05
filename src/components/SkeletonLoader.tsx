export function BucketSkeleton() {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-sky-50 to-save-50 p-6 shadow-xl border-2 border-white/50 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-16 h-16 rounded-2xl bg-sky-200" />
        <div className="h-8 w-24 bg-clay-200 rounded-xl" />
      </div>
      <div className="space-y-3">
        <div className="h-7 w-32 bg-clay-200 rounded-xl" />
        <div className="h-5 w-40 bg-clay-200 rounded-xl" />
      </div>
    </div>
  );
}

export function HistorySkeleton() {
  return (
    <div className="rounded-2xl border-2 border-white bg-white px-5 py-4 shadow-md animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-5 w-40 bg-clay-200 rounded-xl" />
          <div className="h-4 w-32 bg-clay-200 rounded-xl" />
        </div>
        <div className="h-7 w-20 bg-clay-200 rounded-xl ml-4" />
      </div>
    </div>
  );
}

