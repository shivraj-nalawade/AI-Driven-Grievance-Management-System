import React, { useEffect, useRef } from 'react';

interface Props {
  errors?: string | string[];
}

const FormErrorSummary: React.FC<Props> = ({ errors }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!errors) return;
    // focus the error summary so screen readers announce it
    ref.current?.focus();
  }, [errors]);

  if (!errors) return null;

  const items = Array.isArray(errors) ? errors : [errors];

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-live="assertive"
      className="mb-4 p-4 rounded-md bg-red-50 border border-red-200 text-red-900"
    >
      <p className="font-semibold mb-2">There was a problem</p>
      <ul className="list-disc pl-5 text-sm">
        {items.map((err, i) => (
          <li key={i}>{err}</li>
        ))}
      </ul>
    </div>
  );
};

export { FormErrorSummary };
