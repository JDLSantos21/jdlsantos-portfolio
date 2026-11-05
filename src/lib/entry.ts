export const ENTRY_MINIMUM_MS = 600;

/** Only the unelapsed part is waited; asset loading and the minimum overlap. */
export function getEntryMinimumRemaining(startedAt: number, now: number): number {
  if (!Number.isFinite(startedAt) || !Number.isFinite(now)) return 0;
  return Math.max(0, ENTRY_MINIMUM_MS - Math.max(0, now - startedAt));
}
