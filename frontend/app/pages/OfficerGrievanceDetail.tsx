import { useState } from "react";
import { AttachmentCarousel } from "../components/officer/AttachmentCarousel";
import { StatusTimeline } from "../components/officer/StatusTimeline";
import { StatusUpdateForm } from "../components/officer/StatusUpdateForm";
import { ActionButtons } from "../components/officer/ActionButtons";

type MockAttachment = {
  id: string;
  file: string;
};

type MockHistoryItem = {
  status: string;
  remarks: string;
  updatedBy?: string;
  updatedAt: string;
};

const mockAttachments: MockAttachment[] = [
  {
    id: "1",
    file: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "2",
    file: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "3",
    file: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=900&q=80",
  },
];

const initialMockHistory: MockHistoryItem[] = [
  {
    status: "SUBMITTED",
    remarks: "Citizen submitted the grievance via the portal.",
    updatedBy: "System",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    status: "UNDER_REVIEW",
    remarks: "Assigned to Ward Officer for initial review.",
    updatedBy: "Admin Desk",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
  {
    status: "IN_PROGRESS",
    remarks: "Site inspection scheduled for tomorrow morning.",
    updatedBy: "Ward Officer Mehta",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

type OfficerGrievanceDetailProps = {
  grievanceId?: string | null;
};

export default function OfficerGrievanceDetail({
  grievanceId,
}: OfficerGrievanceDetailProps) {
  const effectiveGrievanceId = grievanceId || "GRV-2025-000123";
  const [history, setHistory] = useState<MockHistoryItem[]>(initialMockHistory);
  const [actionLoading, setActionLoading] = useState(false);

  const addHistoryEntry = (status: string, remarks: string) => {
    setHistory((current) => [
      {
        status,
        remarks,
        updatedBy: "You",
        updatedAt: new Date().toISOString(),
      },
      ...current,
    ]);
  };

  const handleEscalate = async () => {
    setActionLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      addHistoryEntry(
        "ESCALATED",
        "Grievance escalated to higher authority for further action.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolve = async () => {
    setActionLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      addHistoryEntry(
        "RESOLVED",
        "Marked as resolved after verification of corrective measures.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-6 dark:from-slate-900 dark:to-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Officer Console
            </p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Grievance Details
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Manage and update the status of citizen complaints from a single
              view.
            </p>
          </div>
          <div className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-medium text-slate-50 shadow-sm dark:bg-slate-800">
            ID: <span className="font-mono">{effectiveGrievanceId}</span>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Complaint details
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Overview of the grievance as submitted by the citizen.
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
                  IN_PROGRESS
                </span>
              </div>

              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Citizen name
                  </dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-50">
                    Rahul Sharma
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Ward / Area
                  </dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-50">
                    Ward 14 - Laxmi Nagar
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Category
                  </dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-50">
                    Solid Waste Management
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Submitted on
                  </dt>
                  <dd className="mt-1 text-slate-900 dark:text-slate-50">
                    {new Date(
                      Date.now() - 1000 * 60 * 60 * 26,
                    ).toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Description
                </h3>
                <p className="mt-1 text-slate-700 dark:text-slate-200">
                  Residents have reported uncollected garbage piling up near the
                  main market lane for over a week. The waste is blocking part
                  of the road and causing foul smell, attracting stray animals
                  and posing a health risk.
                </p>
              </div>
            </section>

            <AttachmentCarousel attachments={mockAttachments} />

            <StatusTimeline history={history} />
          </div>

          <div className="space-y-4">
            <StatusUpdateForm
              grievanceId={effectiveGrievanceId}
              onSuccess={() =>
                addHistoryEntry(
                  "UNDER_REVIEW",
                  "Status updated via officer interface.",
                )
              }
            />
            <ActionButtons
              onEscalate={handleEscalate}
              onResolve={handleResolve}
              loading={actionLoading}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

