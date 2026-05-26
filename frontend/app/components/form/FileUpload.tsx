import React, { useState, useId } from "react";
import type { FC, InputHTMLAttributes } from "react";

interface FileUploadProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  acceptedFormats?: string[];
  maxSize?: number; // in MB
  preview?: boolean;
}

const FileUpload: FC<FileUploadProps> = ({
  label,
  error,
  helperText,
  fullWidth = true,
  acceptedFormats = [],
  maxSize = 5, // 5MB default
  preview = false,
  className = "",
  disabled = false,
  ...props
}) => {
  const generatedId = useId();
  const inputId = props.id ?? generatedId;
  const describedBy = (error || uploadError) ? `${inputId}-error` : helperText ? `${inputId}-help` : undefined;
  const [fileName, setFileName] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) return;

    // Check file size
    const fileSizeInMB = file.size / (1024 * 1024);
    if (fileSizeInMB > maxSize) {
      setUploadError(`File size must be less than ${maxSize}MB`);
      setFileName("");
      setPreviewUrl("");
      return;
    }

    // Check file type
    if (acceptedFormats.length > 0) {
      const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
      if (!acceptedFormats.includes(fileExtension) && !acceptedFormats.includes(file.type)) {
        setUploadError(
          `Only these formats are allowed: ${acceptedFormats.join(", ")}`
        );
        setFileName("");
        setPreviewUrl("");
        return;
      }
    }

    setFileName(file.name);
    setUploadError("");

    // Generate preview for images
    if (preview && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }

    // Call parent onChange if provided
    props.onChange?.(e);
  };

  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {props.required && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      <div
        className={`
          relative border-2 border-dashed border-gray-300 dark:border-gray-600
          rounded-lg p-6 text-center
          transition-all duration-200
          hover:border-primary hover:bg-primary/5 dark:hover:bg-primary/10
          ${error || uploadError ? "border-danger" : ""}
          ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
          ${className}
        `}
      >
        <input
          id={inputId}
          type="file"
          disabled={disabled}
          aria-describedby={describedBy}
          aria-label={label ?? "File upload"}
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept={acceptedFormats.length > 0 ? acceptedFormats.join(",") : props.accept}
          {...props}
        />

        <svg
          className="mx-auto h-8 w-8 text-gray-400 dark:text-gray-500 mb-2"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20a4 4 0 004 4h24a4 4 0 004-4V20"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 20l10-10 10 10M24 12v16" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        {fileName ? (
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {fileName}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Click to change file
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {acceptedFormats.length > 0 && `Allowed: ${acceptedFormats.join(", ")} • `}
              Max {maxSize}MB
            </p>
          </div>
        )}
      </div>

      {previewUrl && (
        <div className="mt-4">
          <img
            src={previewUrl}
            alt={fileName || "Preview image"}
            onError={() => setPreviewUrl("")}
            className="max-h-48 mx-auto rounded-lg"
          />
        </div>
      )}

      {(error || uploadError) && (
        <p id={`${inputId}-error`} className="text-sm text-danger mt-2">{error || uploadError}</p>
      )}
      {helperText && !error && !uploadError && (
        <p id={`${inputId}-help`} className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {helperText}
        </p>
      )}
    </div>
  );
};

export { FileUpload };
export type { FileUploadProps };
