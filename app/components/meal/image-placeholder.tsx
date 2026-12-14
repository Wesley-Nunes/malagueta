import type { ReactElement } from "react";

/*
 * The fixed recipe photo slot. A real photo drops into the same box; 0.1.0
 * has no image field, so the labelled placeholder is the only state.
 */
export function ImagePlaceholder(): ReactElement {
  return (
    <div
      role="img"
      aria-label="Recipe photo placeholder"
      className="relative flex h-[var(--size-image-stacked-height)] w-full items-center justify-center rounded-card border border-border-subtle bg-subtle tablet:h-[var(--size-image-split-height)] tablet:w-[var(--size-image-split-width)] desktop:h-[var(--size-image-wide-height)] desktop:w-[var(--size-image-wide-width)]"
    >
      <span aria-hidden="true" className="type-eyebrow text-ink-secondary">
        IMAGE — RECIPE PHOTO
      </span>
      <span
        aria-hidden="true"
        className="absolute left-4 top-4 size-3 border-l border-t border-mark"
      />
      <span
        aria-hidden="true"
        className="absolute right-4 top-4 size-3 border-r border-t border-mark"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-4 size-3 border-b border-l border-mark"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-4 right-4 size-3 border-b border-r border-mark"
      />
    </div>
  );
}
