import React from 'react';

interface StepIndicatorProps {
  steps: Array<{ id: string; label: string }>;
  currentStep: string;
  onStepClick?: (stepId: string) => void;
  completedSteps?: string[];
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  onStepClick,
  completedSteps = [],
}) => {
  const currentStepIndex = steps.findIndex(s => s.id === currentStep);
  const progressPercentage = ((currentStepIndex + 1) / steps.length) * 100;

  return (
    <div className="mb-12 w-full">
      <div className="relative w-full max-w-3xl mx-auto">
        {/* Progress bar background */}
        <div className="absolute top-5 left-0 w-full h-1 -z-10 px-12 sm:px-16">
          <div className="relative w-full h-full">
            <div className="absolute inset-0 bg-slate-200 rounded-full"></div>
            <div 
              className="absolute top-0 left-0 h-full bg-cyan-500 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Steps */}
        <div className="flex justify-between items-start">
          {steps.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id);
            const isActive = currentStep === step.id;
            const isPassed = currentStepIndex > index;

            return (
              <div
                key={step.id}
                className="flex flex-col items-center gap-2 w-24 sm:w-32 cursor-pointer group"
                onClick={() => onStepClick?.(step.id)}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg ring-4 ring-white transition-transform ${
                    isActive || isCompleted || isPassed
                      ? 'bg-cyan-500 text-white scale-110'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isCompleted || isPassed ? (
                    <span className="material-symbols-outlined text-xl">check</span>
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={`text-sm font-bold ${
                    isActive ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export { StepIndicator };
export type { StepIndicatorProps };
