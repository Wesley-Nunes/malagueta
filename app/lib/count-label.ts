/**
 * Writes a count with its noun, pluralised in the regular way the interface
 * uses: `1 recipe`, `3 recipes`, `1 component`, `5 steps`.
 */
export function countLabel(count: number, singular: string): string {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}
