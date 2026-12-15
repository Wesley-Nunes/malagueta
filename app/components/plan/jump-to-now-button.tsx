"use client";

import type { ReactElement } from "react";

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

    const line = scroller.querySelector("[data-now-line]");
    const label = scroller.querySelector("[data-timeline-label]");

    if (!(line instanceof HTMLElement) || !(label instanceof HTMLElement)) {
      return;
    }

    const scrollerRect = scroller.getBoundingClientRect();
    const lineRect = line.getBoundingClientRect();
    const labelRect = label.getBoundingClientRect();
    const styles = window.getComputedStyle(scroller);
    const paddingLeft = Number.parseFloat(styles.paddingLeft) || 0;
    const paddingRight = Number.parseFloat(styles.paddingRight) || 0;
    const visibleTrackStart = Math.max(
      labelRect.right,
      scrollerRect.left + paddingLeft,
    );
    const visibleTrackWidth = Math.max(
      0,
      scrollerRect.right - paddingRight - visibleTrackStart,
    );
    const desiredLeft = visibleTrackStart + visibleTrackWidth * 0.4;
    const delta = lineRect.left - desiredLeft;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const left = Math.min(
      Math.max(scroller.scrollLeft + delta, 0),
      maxScroll,
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    scroller.scrollTo({
      left,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`absolute right-4 top-1/2 -translate-y-1/2 type-label-sm text-ink ${visibilityClass}`}
    >
      Jump to now
    </button>
  );
}
