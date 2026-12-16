import type { ReactElement } from "react";

import { INVALID_SERVE_TIME_MESSAGE } from "@/app/lib/serve-time";

type ServeTimeFieldProps = {
  id: string;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
};

export function ServeTimeField({
  id,
  value,
  invalid,
  onChange,
}: ServeTimeFieldProps): ReactElement {
  const messageId = `${id}-message`;
  const message = invalid
    ? INVALID_SERVE_TIME_MESSAGE
    : "We schedule backwards from this time.";

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="type-label-sm text-ink">
        Serve time
      </label>
      <input
        id={id}
        name="serve"
        type="text"
        autoComplete="off"
        spellCheck={false}
        placeholder="HH:MM"
        value={value}
        aria-invalid={invalid}
        aria-describedby={messageId}
        onChange={(event) => onChange(event.target.value)}
        className={`type-time mt-2 h-[var(--size-control-height)] w-full rounded-control border bg-surface px-3 text-ink placeholder:text-ink-secondary ${
          invalid ? "border-urgent" : "border-border-strong"
        }`}
      />
      <p
        id={messageId}
        className={`type-body-sm mt-2 ${
          invalid ? "text-urgent" : "text-ink-secondary"
        }`}
      >
        {message}
      </p>
    </div>
  );
}
