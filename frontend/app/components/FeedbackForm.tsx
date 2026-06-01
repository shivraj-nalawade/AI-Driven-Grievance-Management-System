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
  const [isSatisfied, setIsSatisfied] = useState<boolean | null>(null); 
  const [comments, setComments] = useState<string>("");

  const [result, submitFeedback] = useMutation(SUBMIT_FEEDBACK_MUTATION);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (rating === null) {
      toast.error("Please select a rating");
      return;
    }

    if (isSatisfied === null) {
      toast.error("Please indicate your satisfaction level");
      return;
    }

    if (comments.length > 500) {
      toast.error("Comments must not exceed 500 characters");
      return;
    }

    const finalComplaintId = complaintId ?? "1";
    const finalMobile = mobile ?? "9999999999";

    if (!finalComplaintId || !finalMobile) {
      toast.error("Invalid complaint or mobile information");
      return;
    }

    const toastId = toast.loading("Submitting feedback...");

    try {
      const statusLabel = isSatisfied ? "SATISFIED" : "NOT SATISFIED";
      const userText = comments.trim();
      const combinedComments = `[Resolution: ${statusLabel}] ${userText}`.trim();

      // 🌟 FIXED: Passed variables completely flat without the 'input' wrapper
      const response = await submitFeedback({
        complaintId: String(finalComplaintId),
        mobile: String(finalMobile),
        rating: Number(rating),
        comments: combinedComments ? combinedComments : null,
      });

      if (response.error) {
        console.error("GraphQL error response:", response.error);
        toast.error("Failed to submit feedback", { id: toastId });
        return;
      }

      if (response.data?.submitFeedback) {
        toast.success("Feedback submitted successfully!", { id: toastId });
        setRating(null);
        setIsSatisfied(null);
        setComments("");
        onSuccess?.();
      }
    } catch (error) {
      console.error("Feedback submission error:", error);
      toast.error("Something went wrong. Please try again.", { id: toastId });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-[2rem] border border-slate-800/80 bg-slate-900/40 p-8 backdrop-blur-md shadow-2xl"
    >
      <div>
        <h2 className="text-lg font-bold text-white tracking-tight">
          Rate Your Experience
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Help us improve by sharing your feedback
        </p>
      </div>

      {/* 1. Star Rating Block */}
      <div className="space-y-2">
        <label className="text-xs uppercase tracking-[0.2em] font-black text-cyan-500">
          Rating <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2 pt-1">
          {Array.from({ length: 5 }).map((_, index) => {
            const value = index + 1;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setRating(value)}
                className="hover:scale-110 active:scale-95 transition-transform duration-200"
              >
                <span
                  className={`text-3xl select-none ${
                    rating !== null && rating >= value
                      ? "text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.2)]"
                      : "text-slate-700"
                  }`}
                >
                  ★
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Satisfaction Options Button Toggle Selection */}
      <div className="space-y-2">
        <label className="text-xs uppercase tracking-[0.2em] font-black text-cyan-500">
          Resolution Satisfaction <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-4 pt-1">
          <button
            type="button"
            onClick={() => setIsSatisfied(true)}
            className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-2xl text-sm font-bold border transition-all duration-300 ${
              isSatisfied === true
                ? "bg-green-500/10 border-green-500 text-green-400 shadow-lg shadow-green-500/10"
                : "bg-slate-800/30 border-slate-800 text-slate-400 hover:border-slate-700"
            }`}
          >
            <span className="material-symbols-outlined text-lg">thumb_up</span>
            Satisfied
          </button>
          <button
            type="button"
            onClick={() => setIsSatisfied(false)}
            className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-2xl text-sm font-bold border transition-all duration-300 ${
              isSatisfied === false
                ? "bg-red-500/10 border-red-500 text-red-400 shadow-lg shadow-red-500/10"
                : "bg-slate-800/30 border-slate-800 text-slate-400 hover:border-slate-700"
            }`}
          >
            <span className="material-symbols-outlined text-lg">thumb_down</span>
            Not Satisfied
          </button>
        </div>
      </div>

      {/* 3. Optional Comments Textarea */}
      <div className="space-y-2">
        <label className="text-xs uppercase tracking-[0.2em] font-black text-cyan-500">
          Comments (Optional)
        </label>
        <textarea
          value={comments}
          onChange={(e) => setComments(e.target.value.slice(0, 500))}
          rows={4}
          placeholder="Provide any additional notes or feedback..."
          className="w-full rounded-2xl border border-slate-800/60 bg-slate-800/30 p-4 text-white placeholder:text-slate-600 outline-none transition-all duration-300 focus:border-cyan-500/40 text-sm font-medium leading-relaxed"
        />
        <p className="text-[10px] text-slate-600 font-bold text-right tracking-wider uppercase">
          {comments.length} / 500 characters
        </p>
      </div>

      <button
        type="submit"
        disabled={result.fetching}
        className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-[#020617] text-xs tracking-[0.2em] font-black py-4 rounded-full transition-all active:scale-98 shadow-lg shadow-cyan-500/10"
      >
        {result.fetching ? "SUBMITTING..." : "SUBMIT FEEDBACK"}
      </button>
    </form>
  );
};

export default FeedbackForm;