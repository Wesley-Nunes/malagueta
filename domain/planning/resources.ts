import type { ResourceId } from "../recipe/schema";

export type ResourceCapacities = Record<ResourceId, number>;

export const DEFAULT_CAPACITIES: ResourceCapacities = {
  cook: 1,
  oven: 2,
  burner: 1,
  bowl: 1,
};
