export default function InstructorLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-8 w-64 rounded-xl bg-slate-200/80" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-slate-200/70" />
        <div className="h-24 rounded-2xl bg-slate-200/70" />
        <div className="h-24 rounded-2xl bg-slate-200/70" />
      </div>
      <div className="h-48 rounded-2xl bg-slate-200/70" />
    </div>
  );
}
