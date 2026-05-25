import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation } from "urql";
import { SUBMIT_FEEDBACK_MUTATION } from "../lib/queriesNew";

interface FeedbackFormProps {
  complaintId: string;
  mobile: string;
  onSuccess?: () => void;
}

export function FeedbackForm({
  complaintId,
  mobile,
  onSuccess,
}: FeedbackFormProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [comments, setComments] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [submitResult, submitFeedback] = useMutation(SUBMIT_FEEDBACK_MUTATION);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    // Validation
    if (rating === null) {
      setError("Please select a rating");
      return;
    }

    if (comments.length > 500) {
      setError("Comments must not exceed 500 characters");
      return;
    }

    try {
      const result = await submitFeedback({
        complaintId,
        mobile,
        rating,
        comments: comments.trim() || null,
      });

      if (result.error) {
        setError("Failed to submit feedback: " + result.error.message);
      } else if (result.data?.submitFeedback) {
        setSuccess("Thank you! Your feedback has been submitted successfully.");
        setRating(null);
        setComments("");
        if (onSuccess) {
          onSuccess();
        }
        // Auto-clear success message after 4 seconds
        setTimeout(() => setSuccess(null), 4000);
      }
    } catch (err) {
      setError("Failed to submit feedback. Please try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Rate Your Experience
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Help us improve by sharing your feedback
        </p>
      </div>

      {/* Star Rating */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Rating <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setRating(index + 1)}
              className="transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary rounded"
              aria-label={`Rate ${index + 1} star${index !== 0 ? "s" : ""}`}
            >
              <span
                className={`text-3xl ${
                  rating && rating > index
                    ? "text-yellow-400"
                    : "text-gray-300 dark:text-gray-600"
                }`}
              >
                ★
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div className="space-y-2">
        <label
          htmlFor="comments"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Comments (Optional)
        </label>
        <textarea
          id="comments"
          value={comments}
          onChange={(e) => setComments(e.target.value.slice(0, 500))}
          placeholder="Share your thoughts (max 500 characters)"
          rows={4}
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-900 placeholder-slate-500 transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-0 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {comments.length}/500 characters
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}

      {/* Success Message */}
      {success && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400">
          {success}
        </p>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitResult.fetching}
        className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-slate-900"
      >
        {submitResult.fetching ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
}

export default FeedbackForm;
