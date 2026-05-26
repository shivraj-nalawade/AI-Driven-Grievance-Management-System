import React, { useId } from "react";
import type { FC } from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  options: Array<{ value: string | number; label: string }>;
  placeholder?: string;
}

const Select: FC<SelectProps> = ({
  label,
  error,
  helperText,
  fullWidth = true,
  options,
  placeholder = "Select an option",
  className = "",
  disabled = false,
  ...props
}) => {
  const generatedId = useId();
  const selectId = props.id ?? generatedId;
  const describedBy = error ? `${selectId}-error` : helperText ? `${selectId}-help` : undefined;
  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {props.required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <select
        id={selectId}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={!!error}
        className={`
          w-full px-4 py-2 rounded-lg
          border border-gray-300 dark:border-gray-600
          bg-white dark:bg-gray-900
          text-gray-900 dark:text-white
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
          disabled:opacity-50 disabled:cursor-not-allowed
          appearance-none
          ${error ? "border-danger focus:ring-danger" : ""}
          ${className}
        `}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="text-sm text-danger mt-1">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${selectId}-help`} className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
};

export { Select };
export type { SelectProps };
