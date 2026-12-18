import type { ReactElement } from "react";

import { buttonClassName } from "@/app/lib/button-styles";

type ResetPlanButtonProps = {
  className?: string;
  onClick: () => void;
};

export function ResetPlanButton({
  className = "",
  onClick,
}: ResetPlanButtonProps): ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${buttonClassName("quiet")} cursor-pointer ${className}`}
    >
      Reset plan
    </button>
  );
}
