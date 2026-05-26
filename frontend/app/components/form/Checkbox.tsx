import React, { useId } from "react";
import type { FC, InputHTMLAttributes } from "react";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
}

const Checkbox: FC<CheckboxProps> = ({
  label,
  error,
  className = "",
  disabled = false,
  ...props
}) => {
  const generatedId = useId();
  const checkboxId = props.id ?? generatedId;
  const describedBy = error ? `${checkboxId}-error` : undefined;
  return (
    <div>
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id={checkboxId}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={!!error}
          className={`
            w-4 h-4 rounded border-gray-300 dark:border-gray-600
            text-primary bg-white dark:bg-gray-900
            focus:ring-primary
            disabled:opacity-50 disabled:cursor-not-allowed
            cursor-pointer
            ${error ? "border-danger" : ""}
            ${className}
          `}
          {...props}
        />
        {label && (
          <label htmlFor={checkboxId} className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
            {label}
          </label>
        )}
      </div>
      {error && <p className="text-sm text-danger mt-1">{error}</p>}
    </div>
  );
};

export { Checkbox };
export type { CheckboxProps };
