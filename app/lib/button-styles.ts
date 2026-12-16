export type ButtonHierarchy = "primary" | "quiet";

const BASE_CLASS =
  "inline-flex h-[var(--size-control-height)] items-center justify-center rounded-control type-label-md";

const HIERARCHY_CLASSES: Record<ButtonHierarchy, string> = {
  primary:
    "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text",
  quiet: "text-ink hover:bg-hover active:bg-pressed",
};

export function buttonClassName(hierarchy: ButtonHierarchy): string {
  return `${BASE_CLASS} ${HIERARCHY_CLASSES[hierarchy]}`;
}
