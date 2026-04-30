type ActionButtonsProps = {
  onEscalate: () => void;
  onResolve: () => void;
  loading?: boolean;
};

export function ActionButtons({
  onEscalate,
  onResolve,
  loading = false,
}: ActionButtonsProps) {
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
        Quick Actions
      </h3>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onEscalate}
          disabled={loading}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-70 focus-visible-ring"
        >
          {loading && (
            <span className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}
          <span>Escalate</span>
        </button>
        <button
          type="button"
          onClick={onResolve}
          disabled={loading}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-visible-ring"
        >
          {loading && (
            <span className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}
          <span>Mark Resolved</span>
        </button>
      </div>
    </div>
  );
}

