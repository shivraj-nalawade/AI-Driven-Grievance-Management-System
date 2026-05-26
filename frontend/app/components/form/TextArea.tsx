import React, { useId } from "react";
import type { FC, TextareaHTMLAttributes, ReactNode } from "react";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  rows?: number;
}

const TextArea: FC<TextAreaProps> = ({
  label,
  error,
  helperText,
  fullWidth = true,
  rows = 4,
  className = "",
  disabled = false,
  ...props
}) => {
  const generatedId = useId();
  const textareaId = props.id ?? generatedId;
  const describedBy = error ? `${textareaId}-error` : helperText ? `${textareaId}-help` : undefined;
  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {props.required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        disabled={disabled}
        rows={rows}
        aria-describedby={describedBy}
        aria-invalid={!!error}
        className={`
          w-full px-4 py-3 rounded-lg
          border border-gray-300 dark:border-gray-600
          bg-white dark:bg-gray-900
          text-gray-900 dark:text-white
          placeholder-gray-500 dark:placeholder-gray-400
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
          disabled:opacity-50 disabled:cursor-not-allowed
          resize-vertical
          ${error ? "border-danger focus:ring-danger" : ""}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="text-sm text-danger mt-1">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${textareaId}-help`} className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
};

export { TextArea };
export type { TextAreaProps };
