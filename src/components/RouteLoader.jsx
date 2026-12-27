export default function RouteLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4"
    >
      <div className="w-10 h-10 rounded-full border-4 border-slate-200 dark:border-slate-700 border-t-amazonOrange animate-spin" />
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Loading...
      </p>
    </div>
  );
}
