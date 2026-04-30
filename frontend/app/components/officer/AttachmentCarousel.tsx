import { useRef, useState } from "react";

type Attachment = {
  id: string;
  file: string;
  url: string; // ✅ Absolute path from the Django resolver
};

type AttachmentCarouselProps = {
  attachments: Attachment[];
};

export function AttachmentCarousel({ attachments }: AttachmentCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const hasAttachments = attachments.length > 0;

  const scrollToIndex = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const child = container.children[index] as HTMLElement | undefined;
    if (!child) return;
    child.scrollIntoView({ behavior: "smooth", inline: "center" });
  };

  const handleNext = () => {
    if (!hasAttachments) return;
    const nextIndex = (currentIndex + 1) % attachments.length;
    setCurrentIndex(nextIndex);
    scrollToIndex(nextIndex);
  };

  const handlePrev = () => {
    if (!hasAttachments) return;
    const nextIndex =
      (currentIndex - 1 + attachments.length) % attachments.length;
    setCurrentIndex(nextIndex);
    scrollToIndex(nextIndex);
  };

  const openPreview = (index: number) => {
    setPreviewIndex(index);
  };

  const closePreview = () => {
    setPreviewIndex(null);
  };

  if (!hasAttachments) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-sm text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
        No attachments available.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Attachments
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex size-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            aria-label="Previous attachment"
          >
            <span className="material-symbols-outlined text-lg">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex size-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            aria-label="Next attachment"
          >
            <span className="material-symbols-outlined text-lg">chevron_right</span>
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
      >
        {attachments.map((attachment, index) => (
          <button
            key={attachment.id}
            type="button"
            onClick={() => openPreview(index)}
            className={[
              "relative h-32 w-40 flex-shrink-0 snap-center overflow-hidden rounded-lg border text-left shadow-sm transition-all",
              index === currentIndex
                ? "border-blue-500 ring-2 ring-blue-500/40"
                : "border-slate-200 hover:border-blue-400 dark:border-slate-700 dark:hover:border-blue-400",
            ].join(" ")}
          >
            <img
              src={attachment.url} // ✅ UPDATED: Changed from .file to .url
              alt={`Attachment ${index + 1}`}
              className="h-full w-full object-cover"
              onError={(e) => {
                console.error("Image failed to load:", attachment.url);
              }}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/70 to-transparent px-2 py-1">
              <p className="truncate text-xs font-medium text-white">
                Attachment {index + 1}
              </p>
            </div>
          </button>
        ))}
      </div>

      {previewIndex !== null && attachments[previewIndex] && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 px-4 py-8">
          <div className="relative w-full max-w-4xl rounded-2xl bg-slate-950/90 p-3 shadow-2xl">
            <button
              type="button"
              onClick={closePreview}
              className="absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-full bg-slate-900 text-slate-200 shadow-md hover:bg-slate-800 focus-visible-ring"
              aria-label="Close preview"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
            <div className="mt-6 flex items-center justify-center">
              <img
                src={attachments[previewIndex].url} // ✅ UPDATED: Changed from .file to .url
                alt="Enlarged view"
                className="max-h-[70vh] w-auto rounded-lg border border-slate-800 object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}