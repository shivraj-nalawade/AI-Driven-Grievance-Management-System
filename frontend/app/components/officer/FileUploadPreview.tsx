import { useCallback, useState, useId } from "react";
import type { ChangeEvent, DragEvent } from "react";

type FileUploadPreviewProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
  label?: string;
  maxSizeMb?: number;
};

const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "application/pdf",
];

export function FileUploadPreview({
  file,
  onFileChange,
  label = "Attachment",
  maxSizeMb = 5,
}: FileUploadPreviewProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSetFile = useCallback(
    (nextFile: File | null) => {
      if (!nextFile) {
        setError(null);
        onFileChange(null);
        return;
      }

      if (!ACCEPTED_TYPES.includes(nextFile.type)) {
        setError("Only PNG, JPG, JPEG and PDF files are allowed.");
        onFileChange(null);
        return;
      }

      const maxBytes = maxSizeMb * 1024 * 1024;
      if (nextFile.size > maxBytes) {
        setError(`File size must be less than ${maxSizeMb}MB.`);
        onFileChange(null);
        return;
      }

      setError(null);
      onFileChange(nextFile);
    },
    [maxSizeMb, onFileChange],
  );

  const inputId = useId();
  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    validateAndSetFile(nextFile);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const nextFile = event.dataTransfer.files?.[0] ?? null;
    validateAndSetFile(nextFile);
  };

  const handleRemoveFile = () => {
    validateAndSetFile(null);
  };

  const isImage = file ? file.type.startsWith("image/") : false;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <div
        className={[
          "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors cursor-pointer",
          isDragging
            ? "border-blue-500 bg-blue-50/60 dark:border-blue-400 dark:bg-blue-950/20"
            : "border-slate-300/80 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-blue-400 dark:hover:bg-slate-900/70",
        ].join(" ")}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id={inputId}
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={handleFileInputChange}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />

        <label htmlFor={inputId} className="flex flex-col items-center justify-center gap-1 cursor-pointer">
          <span className="material-symbols-outlined text-slate-500 dark:text-slate-300 text-3xl">
            upload_file
          </span>

          <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
            Drag & drop or click to upload
          </span>

          <span className="text-xs text-slate-500 dark:text-slate-400">
            PNG, JPG, JPEG, PDF up to {maxSizeMb}MB
          </span>
        </label>
      </div>

      {error && (
        <p id={`${inputId}-error`} className="text-xs font-medium text-red-500 dark:text-red-400">
          {error}
        </p>
      )}

      {file && (
        <div className="mt-2 flex items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900">
          {isImage ? (
            <div className="relative h-12 w-12 overflow-hidden rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200">
              <span className="material-symbols-outlined text-xl">
                description
              </span>
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
              {file.name}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>

          <button
            type="button"
            onClick={handleRemoveFile}
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}