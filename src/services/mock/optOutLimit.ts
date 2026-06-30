import { OptOutLimitError } from "@/services/errors";

/** Tracks daily opt-out limits per LOB in mock mode (calendar day, local timezone). */

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const lastOptOutByLob = new Map<string, string>();

export function getBlockedLobIds(lobIds: string[]): string[] {
  const today = todayKey();
  return lobIds.filter((id) => lastOptOutByLob.get(id) === today);
}

export function assertCanOptOut(lobIds: string[]): void {
  const blocked = getBlockedLobIds(lobIds);
  if (blocked.length > 0) {
    throw new OptOutLimitError(blocked);
  }
}

export function recordOptOuts(lobIds: string[]): void {
  const today = todayKey();
  for (const id of lobIds) {
    lastOptOutByLob.set(id, today);
  }
}

export function canOptOutToday(lobId: string): boolean {
  return lastOptOutByLob.get(lobId) !== todayKey();
}
