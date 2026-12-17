"use client";

import type { ReactElement } from "react";

import { scrollTimelineToNow } from "@/app/lib/plan-timeline-scroll";

type JumpToNowButtonProps = {
  scrollId: string;
  visibilityClass: string;
};

export function JumpToNowButton({
  scrollId,
  visibilityClass,
}: JumpToNowButtonProps): ReactElement {
  function handleClick(): void {
    const scroller = document.getElementById(scrollId);

    if (!(scroller instanceof HTMLElement)) {
      return;
    }

    scrollTimelineToNow(scroller);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`type-label-sm justify-self-end text-ink ${visibilityClass}`}
    >
      Jump to now
    </button>
  );
}
