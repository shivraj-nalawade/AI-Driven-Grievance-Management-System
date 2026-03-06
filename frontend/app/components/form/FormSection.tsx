import React from 'react';

interface FormSectionProps {
  stepNumber: number;
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
  showEditButton?: boolean;
  withBorder?: boolean;
}

const FormSection: React.FC<FormSectionProps> = ({
  stepNumber,
  title,
  onEdit,
  children,
  showEditButton = false,
  withBorder = true,
}) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${
        withBorder ? 'p-6 sm:p-8 border-b border-slate-100' : ''
      }`}
    >
      <div
        className={`flex items-center ${
          showEditButton
            ? 'justify-between items-start'
            : 'justify-start items-center'
        } ${withBorder ? 'pb-6 border-b border-slate-100' : 'mb-6'}`}
      >
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold text-slate-600">
            {stepNumber}
          </span>
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        </div>
        {showEditButton && onEdit && (
          <button
            onClick={onEdit}
            className="flex items-center gap-1 text-sm font-bold text-cyan-500 hover:text-cyan-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-cyan-500/10"
          >
            <span className="material-symbols-outlined text-lg">edit</span>
            Edit
          </button>
        )}
      </div>
      <div className={showEditButton ? '' : ''}>{children}</div>
    </div>
  );
};

export { FormSection };
export type { FormSectionProps };
