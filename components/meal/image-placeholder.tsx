import type { ReactElement } from "react";

const CORNERS = [
  "image-corner-top-left",
  "image-corner-top-right",
  "image-corner-bottom-left",
  "image-corner-bottom-right",
] as const;

/**
 * The fixed recipe photo slot. A real photo drops into the same box; 0.1.0 has
 * no image field, so the labelled placeholder is the only state.
 */
export function ImagePlaceholder(): ReactElement {
  return (
    <div
      role="img"
      aria-label="Recipe photo placeholder"
      className="image-slot"
    >
      <span aria-hidden="true" className="type-eyebrow text-ink-secondary">
        IMAGE — RECIPE PHOTO
      </span>
      {CORNERS.map((corner) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`image-corner ${corner}`}
        />
      ))}
    </div>
  );
}
