import type {
  ResourceDemand,
  ResourceId,
} from "../../domain/recipe/schema";

export const RESOURCE_LABELS: Record<ResourceId, string> = {
  cook: "Hands-on",
  oven: "Oven",
  burner: "Burner",
  bowl: "Bowl",
};

/**
 * Interface words for a resource list: the cook first, then the declared
 * order, joined with ` + `; no resource reads `Waiting`.
 */
export function formatResourceIds(resources: readonly ResourceId[]): string {
  if (resources.length === 0) {
    return "Waiting";
  }

  const cook = resources.filter((resource) => resource === "cook");
  const others = resources.filter((resource) => resource !== "cook");

  return [...cook, ...others]
    .map((resource) => RESOURCE_LABELS[resource])
    .join(" + ");
}

export function formatResources(resources: readonly ResourceDemand[]): string {
  return formatResourceIds(resources.map((demand) => demand.resource));
}
