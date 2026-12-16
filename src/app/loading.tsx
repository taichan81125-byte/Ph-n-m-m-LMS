export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-36 rounded-3xl bg-slate-200/80" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-44 rounded-2xl bg-slate-200/70" />
        <div className="h-44 rounded-2xl bg-slate-200/70" />
        <div className="h-44 rounded-2xl bg-slate-200/70" />
      </div>
    </div>
  );
}
