import { useState } from "react";
import type { FC, FormEvent } from "react";
import { useMutation } from "urql";
import { SUBMIT_FEEDBACK_MUTATION } from "../lib/queriesNew";
import toast from "react-hot-toast";


interface FeedbackFormProps {
  complaintId: string;
  mobile: string;
  onSuccess?: () => void;
}

const FeedbackForm: FC<FeedbackFormProps> = ({
  complaintId,
  mobile,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number | null>(null);
  const [comments, setComments] = useState<string>("");

  const [result, submitFeedback] = useMutation(SUBMIT_FEEDBACK_MUTATION);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (rating === null) {
      toast.error("Please select a rating");
      return;
    }

    if (comments.length > 500) {
      toast.error("Comments must not exceed 500 characters");
      return;
    }

    // Validate required fields with fallback values for testing
    const finalComplaintId = complaintId ?? "1";
    const finalMobile = mobile ?? "9999999999";

    if (!finalComplaintId || !finalMobile) {
      toast.error("Invalid complaint or mobile information");
      return;
    }

    const toastId = toast.loading("Submitting feedback...");

    try {
      const variables = {
        complaintId: String(finalComplaintId),
        mobile: String(finalMobile),
        rating: Number(rating),
        comments: comments.trim() ? comments.trim() : null,
      };

      console.log("Submitting feedback variables:", variables);

      const response = await submitFeedback(variables);

      if (response.error) {
        console.error("GraphQL error response:", response.error);
        toast.error("Failed to submit feedback", { id: toastId });
        return;
      }

      if (response.data?.submitFeedback) {
        toast.success("Feedback submitted successfully!", {
          id: toastId,
        });

        setRating(null);
        setComments("");

        onSuccess?.();
      }
    } catch (error) {
      console.error("Feedback submission error:", error);
      toast.error("Something went wrong. Please try again.", {
        id: toastId,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Rate Your Experience
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Help us improve by sharing your feedback
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Rating <span className="text-red-500">*</span>
        </label>

        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, index) => {
            const value = index + 1;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setRating(value)}
                className="hover:scale-110 transition"
              >
                <span
                  className={`text-3xl ${
                    rating !== null && rating >= value
                      ? "text-yellow-400"
                      : "text-gray-300 dark:text-gray-600"
                  }`}
                >
                  ★
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Comments (Optional)
        </label>

        <textarea
          value={comments}
          onChange={(e) =>
            setComments(e.target.value.slice(0, 500))
          }
          rows={4}
          placeholder="Max 500 characters"
          className="w-full rounded-lg border p-2 dark:bg-slate-800"
        />

        <p className="text-xs text-slate-500">
          {comments.length}/500 characters
        </p>
      </div>

      <button
        type="submit"
        disabled={result.fetching}
        className="w-full bg-blue-600 text-white py-2 rounded-lg disabled:opacity-50"
      >
        {result.fetching ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
};

export default FeedbackForm;