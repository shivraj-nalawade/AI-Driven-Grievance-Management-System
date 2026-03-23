import { useState } from "react";
import type { FormEvent } from "react";
import { FileUploadPreview } from "./FileUploadPreview";

type StatusUpdateFormProps = {
  grievanceId: string;
  onSuccess?: () => void;
};

type StatusOption = "UNDER_REVIEW" | "IN_PROGRESS" | "RESOLVED" | "ESCALATED";

const STATUS_OPTIONS: { value: StatusOption; label: string }[] = [
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "ESCALATED", label: "Escalated" },
];

export function StatusUpdateForm({
  grievanceId,
  onSuccess,
}: StatusUpdateFormProps) {
  const [status, setStatus] = useState<StatusOption>("UNDER_REVIEW");
  const [remarks, setRemarks] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (remarks.trim().length < 10) {
      setError("Remarks must be at least 10 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      // Mock async submission; to be replaced with real API integration.
      await new Promise((resolve) => setTimeout(resolve, 800));

      setSuccessMessage("Status updated successfully.");
      if (onSuccess) {
        onSuccess();
      }

      // Optionally reset remarks and file while keeping current status.
      setRemarks("");
      setFile(null);
    } catch {
      setError("Failed to update status. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Update Status
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Grievance ID: <span className="font-mono">{grievanceId}</span>
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="status"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Status
          </label>
          <select
            id="status"
            name="status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as StatusOption)
            }
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus-visible-ring dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="remarks"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Remarks
          </label>
          <textarea
            id="remarks"
            name="remarks"
            rows={4}
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            className="block w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus-visible-ring dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
            placeholder="Add details about the current status, actions taken, and next steps..."
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Minimum 10 characters. Be specific and concise.
          </p>
        </div>

        <FileUploadPreview file={file} onFileChange={setFile} />
      </div>

      {error && (
        <p className="text-xs font-medium text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {successMessage}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70 focus-visible-ring"
        >
          {submitting && (
            <span className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}
          <span>{submitting ? "Updating..." : "Submit Update"}</span>
        </button>
      </div>
    </form>
  );
}

