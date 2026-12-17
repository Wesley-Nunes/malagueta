import type { ReactElement, ReactNode } from "react";

import Link from "next/link";

type TopbarProps = {
  context?: ReactNode;
};

export function Topbar({ context }: TopbarProps): ReactElement {
  return (
    <header className="sticky top-0 z-40 h-[var(--size-topbar-height)] border-b border-border-subtle bg-app">
      <div className="mx-auto flex h-[calc(var(--size-topbar-height)-1px)] w-full max-w-[var(--size-page-max)] items-center justify-between gap-4 px-4 tablet:px-6 desktop:px-0">
        <Link
          href="/"
          aria-label="malagueta — home"
          className="type-wordmark inline-flex min-h-11 items-center text-ink"
        >
          malagueta
        </Link>
        {context === undefined || context === null ? null : (
          <p className="type-body-sm text-ink">{context}</p>
        )}
      </div>
    </header>
  );
}
