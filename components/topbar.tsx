import type { ReactElement } from "react";
import Link from "next/link";

type TopbarProps = {
  context?: string | undefined;
};

export function Topbar({ context }: TopbarProps): ReactElement {
  return (
    <header className="border-b border-border-subtle bg-app">
      <div className="page-container flex h-[var(--size-topbar-height)] items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="malagueta — home"
          className="type-wordmark inline-flex min-h-11 items-center text-ink"
        >
          malagueta
        </Link>
        {context === undefined ? null : (
          <p className="type-body-sm text-ink">{context}</p>
        )}
      </div>
    </header>
  );
}
