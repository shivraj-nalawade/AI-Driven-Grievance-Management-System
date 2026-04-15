import type { FC } from "react";
import FeedbackForm from "../components/FeedbackForm";

const FeedbackPage: FC = () => {
  // In a real scenario, these would come from route params or query string
  const complaintId = "1";
  const mobile = "1234567890";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Share Your Feedback
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Your feedback helps us serve you better
          </p>
        </div>

        <FeedbackForm complaintId={complaintId} mobile={mobile} />
      </div>
    </div>
  );
};

export default FeedbackPage;
