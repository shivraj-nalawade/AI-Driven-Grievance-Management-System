type StatusHistoryItem = {
  status: string;
  remarks: string;
  updatedBy?: string;
  updatedAt: string;
};

type StatusTimelineProps = {
  history: StatusHistoryItem[];
};

const STATUS_COLOR_CLASSES: Record<string, string> = {
  UNDER_REVIEW:
    "bg-amber-50 text-amber-700 ring-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300",
  IN_PROGRESS:
    "bg-blue-50 text-blue-700 ring-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300",
  RESOLVED:
    "bg-emerald-50 text-emerald-700 ring-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  ESCALATED:
    "bg-rose-50 text-rose-700 ring-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300",
};

export function StatusTimeline({ history }: StatusTimelineProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
        Status Timeline
      </h2>
      {history.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No updates recorded yet.
        </p>
      ) : (
        <ol className="relative space-y-5 border-l border-slate-200 pl-4 dark:border-slate-700">
          {history.map((item, index) => {
            const colorClasses =
              STATUS_COLOR_CLASSES[item.status] ??
              "bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-200";

            return (
              <li key={index} className="relative">
                <div className="absolute -left-[9px] top-1 size-3 rounded-full border-2 border-white bg-blue-500 shadow-sm dark:border-slate-950" />
                <div className="ml-2 rounded-lg bg-slate-50 p-3 text-sm shadow-sm dark:bg-slate-900/60">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={[
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset",
                        colorClasses,
                      ].join(" ")}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.updatedAt).toLocaleString()}
                    </span>
                  </div>
                  {item.updatedBy && (
                    <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                      Updated by:{" "}
                      <span className="font-semibold">{item.updatedBy}</span>
                    </p>
                  )}
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                    {item.remarks}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

