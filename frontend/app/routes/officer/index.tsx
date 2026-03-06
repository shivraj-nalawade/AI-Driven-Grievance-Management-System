import { useNavigate } from "react-router";

const MOCK_GRIEVANCES = ["GRV-2026-0001", "GRV-2026-0002", "GRV-2026-0003"];

export default function OfficerDashboardRoute() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-6 dark:from-slate-900 dark:to-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Officer Console
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Officer Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            View assigned grievances and open individual complaints for detailed
            handling.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Assigned grievances
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            This is a mock list for UI integration. Backend wiring will be added
            later.
          </p>

          <ul className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/60 dark:divide-slate-700 dark:border-slate-800 dark:bg-slate-900/40">
            {MOCK_GRIEVANCES.map((id) => (
              <li
                key={id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {id}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mock grievance for officer flow testing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/officer/grievance/${id}`)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible-ring"
                >
                  <span>Open Complaint</span>
                  <span className="material-symbols-outlined text-base">
                    open_in_new
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

