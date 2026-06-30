import type {
  ActivityAction,
  Channel,
  ConsentLifecycleAction,
  ConsentLifecycleEvent,
  LobConsentDetail,
} from "@/services/types";
import { activityLog, enterprises } from "@/data/mockData";
import { findLobById } from "@/lib/consentLogic";

const actionMap: Partial<Record<ActivityAction, ConsentLifecycleAction>> = {
  "CONSENT GRANTED": "OPT_IN",
  "CONSENT REVOKED": "OPT_OUT",
  "CONSENT RENEWED": "OPT_IN",
  "CHANNEL UPDATED": "CHANNEL_UPDATE",
  "PREFERENCE CHANGED": "CHANNEL_UPDATE",
};

const lifecycleExtras = new Map<string, ConsentLifecycleEvent[]>();

export function appendLifecycleEvent(event: ConsentLifecycleEvent): void {
  const list = lifecycleExtras.get(event.lobId) ?? [];
  list.unshift(event);
  lifecycleExtras.set(event.lobId, list);
}

function eventsFromActivity(lobId: string, lobName: string): ConsentLifecycleEvent[] {
  return activityLog
    .filter((a) => a.lobId === lobId || a.title === lobName)
    .map((a) => ({
      id: a.id,
      lobId,
      action: actionMap[a.action] ?? "OPT_IN",
      date: a.date,
      actor: a.actor,
      channels: a.description.match(/SMS|Calls|Both/g) as Channel[] | undefined,
      reason: a.action === "CONSENT REVOKED" ? a.description : undefined,
    }));
}

export function buildLobConsentDetail(lobId: string): LobConsentDetail | null {
  const lob = findLobById(enterprises, lobId);
  if (!lob) return null;

  const fromActivity = eventsFromActivity(lobId, lob.name);
  const extras = lifecycleExtras.get(lobId) ?? [];
  const lifecycle = [...extras, ...fromActivity];

  return {
    consentDate: lob.requestedOn || lob.consentDate || "—",
    validTill: lob.consentEnabled
      ? lob.validTill || "—"
      : lob.requestedOn || lob.consentDate
        ? "Awaiting your opt-in"
        : lob.validTill || "—",
    lifecycle,
  };
}

export function lobIdsForBrand(brandId: string): string[] {
  for (const ent of enterprises) {
    const brand = ent.brands.find((b) => b.id === brandId);
    if (brand) return brand.lobs.filter((l) => l.consentEnabled).map((l) => l.id);
  }
  return [];
}

export function lobIdsForEnterprise(enterpriseId: string, onlyEnabled = true): string[] {
  const ent = enterprises.find((e) => e.id === enterpriseId);
  if (!ent) return [];
  return ent.brands
    .flatMap((b) => b.lobs)
    .filter((l) => !onlyEnabled || l.consentEnabled)
    .map((l) => l.id);
}
