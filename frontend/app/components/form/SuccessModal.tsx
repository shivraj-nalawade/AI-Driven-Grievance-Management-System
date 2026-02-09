import React from 'react';
import { Button } from '../common';

interface SuccessModalProps {
  grievanceId: string;
  onTrackStatus: () => void;
  onGoToDashboard: () => void;
}

const SuccessModal: React.FC<SuccessModalProps> = ({
  grievanceId,
  onTrackStatus,
  onGoToDashboard,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-6">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"></div>
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl p-8 text-center border border-slate-100">
        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-50 mb-6 ring-8 ring-green-50/50">
          <span className="material-symbols-outlined text-5xl text-green-600">
            check_circle
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
          Grievance Registered Successfully!
        </h2>
        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
          Your complaint has been submitted to the relevant department for review.
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-8">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
            Grievance ID
          </p>
          <div className="flex items-center gap-2 justify-center">
            <span className="text-2xl font-mono font-bold text-cyan-500">
              {grievanceId}
            </span>
            <button
              className="material-symbols-outlined text-slate-400 text-lg cursor-pointer hover:text-cyan-500 transition-colors"
              onClick={() => {
                navigator.clipboard.writeText(grievanceId);
              }}
              title="Copy to clipboard"
            >
              content_copy
            </button>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <Button
            onClick={onTrackStatus}
            variant="outline"
            className="w-full sm:w-1/2"
          >
            Track Status
          </Button>
          <Button
            onClick={onGoToDashboard}
            variant="primary"
            className="w-full sm:w-1/2"
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};

export { SuccessModal };
export type { SuccessModalProps };
