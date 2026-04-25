export function Spinner({ label = 'Loading' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-10"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-agro-700 border-t-agro-300" />
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}
