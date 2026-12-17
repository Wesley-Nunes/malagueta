import type { ReactElement } from "react";

import { buttonClassName } from "@/app/lib/button-styles";

type ResetPlanButtonProps = {
  className?: string;
};

export function ResetPlanButton({
  className = "",
}: ResetPlanButtonProps): ReactElement {
  return (
    <button
      type="button"
      disabled
      className={`${buttonClassName("quiet")} cursor-default disabled:pointer-events-none ${className}`}
    >
      Reset plan
    </button>
  );
}
