import { recomputeEnterprise, resolveLobApiStatus } from "@/lib/consentLogic";
import type {
  ActivityItem,
  Channel,
  ConsentLifecycleEvent,
  Enterprise,
  LobConsentDetail,
  LOB,
} from "@/services/types";
import type {
  ConsentHistoryEntry,
  ConsentRecord,
  Entity,
} from "@/services/openapiTypes";

/** The only selectable channel options, matching the manage API (sms | voice | both). */
export const CHANNEL_OPTIONS: Channel[] = ["SMS", "Calls", "Both"];

const CATEGORY_BY_ID: Record<number, string> = {
  1: "Banking",
  2: "Real Estate",
  3: "Education",
  4: "Health",
  5: "Consumer goods and automobiles",
  6: "Communication/Broadcasting/Entertainment/IT",
  7: "Tourism and Leisure",
  8: "Food and Beverages",
};

/** Map consent_migration channel codes (1=SMS, 2=Voice) to a single UI option. */
export function channelCodesToLabels(codes: number[]): Channel[] {
  const hasSms = codes.includes(1);
  const hasVoice = codes.includes(2);
  if (hasSms && hasVoice) return ["Both"];
  if (hasVoice) return ["Calls"];
  if (hasSms) return ["SMS"];
  return [];
}

export function channelsToManageValue(channels: Channel[]): "sms" | "voice" | "both" {
  if (channels.includes("Both")) return "both";
  if (channels.includes("Calls")) return "voice";
  return "sms";
}

function formatDisplayDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatHistoryDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return (
    formatDisplayDate(iso) +
    ` • ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`
  );
}

function mapApiStatus(
  status: number | null
): { apiStatus: LOB["apiStatus"]; consentEnabled: boolean } {
  if (status === 1) return { apiStatus: "active", consentEnabled: true };
  if (status === 2) return { apiStatus: "revoked", consentEnabled: false };
  return { apiStatus: "pending", consentEnabled: false };
}

/** Exported for unit tests — maps OpenAPI consent status codes. */
export function mapConsentApiStatus(status: number | null): LOB["apiStatus"] {
  return mapApiStatus(status).apiStatus!;
}

/** Map OpenAPI `channel_labels` (SMS, Voice) to UI channel options. */
export function apiChannelLabelsToPreferred(labels: string[], codes: number[]): Channel[] {
  if (labels.length > 0) {
    const parsed = parseChannelLabels(labels.join(" "));
    if (parsed.length > 0) return parsed;
  }
  return channelCodesToLabels(codes);
}

function recordToLob(record: ConsentRecord) {
  const { apiStatus, consentEnabled } = mapApiStatus(record.status);
  return {
    id: record.lob_id,
    name: record.lob_name || record.brand_name || "Line of business",
    consentEnabled,
    apiStatus,
    statusLabel: record.status_label,
    consentDate: "",
    validTill: "",
    preferredChannels: apiChannelLabelsToPreferred(
      record.channel_labels,
      record.channels
    ),
    availableChannels: [...CHANNEL_OPTIONS],
    perks: [] as string[],
    consentId: record.consent_id,
  };
}

/** Build one Enterprise from entity metadata + its consent records. */
export function mapEntityToEnterprise(
  entity: Entity,
  records: ConsentRecord[],
  industry = entity.brands[0] ?? "General"
): Enterprise {
  const brandMap = new Map<string, typeof records>();

  for (const r of records) {
    const brandKey = r.brand_name || "__default__";
    const list = brandMap.get(brandKey) ?? [];
    list.push(r);
    brandMap.set(brandKey, list);
  }

  const brands = [...brandMap.entries()].map(([brandName, recs], idx) => {
    const displayName = brandName === "__default__" ? entity.name : brandName;
    return {
      id: `${entity.pe_id}-b${idx}`,
      name: displayName,
      category: displayName,
      lobs: recs.map(recordToLob),
    };
  });

  const ent: Enterprise = {
    id: entity.pe_id,
    name: entity.name,
    industry,
    status: "pending",
    statusLabel: "Pending",
    tags: [],
    contextInfo: `${entity.consents_count} consent${entity.consents_count === 1 ? "" : "s"}`,
    activeConsents: 0,
    revokedConsents: 0,
    brands,
  };

  recomputeEnterprise(ent);
  return ent;
}

export function mapCategoryId(id: number): string {
  return CATEGORY_BY_ID[id] ?? "General";
}

export function historyToActivity(
  entries: ConsentHistoryEntry[],
  enterpriseNames: Map<string, string> = new Map()
): ActivityItem[] {
  return entries.map((e) => {
    const action = historyActionToActivityAction(e);
    const title = e.new_label || e.old_label || "Consent";
    const description = historyEventDescription(e);

    return {
      id: e.id,
      enterpriseId: e.pe_id,
      enterprise: enterpriseNames.get(e.pe_id) ?? e.pe_id,
      lobId: e.lob_id,
      action,
      title,
      description,
      date: formatHistoryDate(e.created_at),
      actor: "SELF" as const,
      refId: e.consent_id,
    };
  });
}

function historyActionToActivityAction(
  e: ConsentHistoryEntry
): ActivityItem["action"] {
  if (e.action === "update_channel") return "CHANNEL UPDATED";
  if (e.new_label === "Revoked" || e.new_value === "2") return "CONSENT REVOKED";
  if (e.new_label === "Active" || e.new_value === "1") return "CONSENT GRANTED";
  if (e.new_label === "Pending" || e.new_value === "0") return "PREFERENCE CHANGED";
  return "PREFERENCE CHANGED";
}

function historyEventDescription(e: ConsentHistoryEntry): string {
  if (e.action === "update_status") {
    let text = `Status changed from ${e.old_label || "—"} to ${e.new_label || "—"}.`;
    if (e.reason_text) text += ` Reason: ${e.reason_text}`;
    return text;
  }
  return `Channels changed from ${e.old_label || "—"} to ${e.new_label || "—"}.`;
}

export function historyToLobConsentDetail(
  entries: ConsentHistoryEntry[],
  lobId: string,
  options?: { apiStatus?: LOB["apiStatus"] }
): LobConsentDetail {
  const sorted = [...entries].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const lifecycle: ConsentLifecycleEvent[] = sorted.map((e) => ({
    id: e.id,
    lobId: e.lob_id || lobId,
    action:
      e.action === "update_channel"
        ? "CHANNEL_UPDATE"
        : e.new_label === "Revoked" || e.new_value === "2"
        ? "OPT_OUT"
        : "OPT_IN",
    channels:
      e.action === "update_channel"
        ? parseChannelLabels(e.new_label)
        : undefined,
    reason: e.reason_text,
    date: formatHistoryDate(e.created_at),
    actor: "SELF",
    description: historyEventDescription(e),
  }));

  const oldest = sorted[sorted.length - 1];

  return {
    consentDate: oldest ? formatDisplayDate(oldest.created_at) : "",
    validTill: options?.apiStatus === "pending" ? "Awaiting your opt-in" : "",
    lifecycle,
  };
}

function parseChannelLabels(label: string): Channel[] {
  const hasSms = /sms/i.test(label);
  const hasVoice = /voice|call/i.test(label);
  if (/both/i.test(label) || (hasSms && hasVoice)) return ["Both"];
  if (hasVoice) return ["Calls"];
  if (hasSms) return ["SMS"];
  return [];
}

/** Resolve consent_id for a lob_id from assembled enterprises. */
export function findConsentId(
  enterprises: Enterprise[],
  lobId: string
): string | undefined {
  for (const ent of enterprises) {
    for (const brand of ent.brands) {
      for (const lob of brand.lobs) {
        if (lob.id === lobId) return lob.consentId;
      }
    }
  }
  return undefined;
}

/** Collect consent ids for LOBs under a brand id. */
export function consentIdsForBrand(enterprises: Enterprise[], brandId: string): string[] {
  for (const ent of enterprises) {
    for (const brand of ent.brands) {
      if (brand.id !== brandId) continue;
      return brand.lobs
        .filter(
          (l) =>
            l.consentId &&
            (resolveLobApiStatus(l) === "active" || resolveLobApiStatus(l) === "pending")
        )
        .map((l) => l.consentId!);
    }
  }
  return [];
}

/** Collect consent ids for all LOBs under an enterprise. */
export function consentIdsForEnterprise(
  enterprises: Enterprise[],
  enterpriseId: string,
  activeOnly: boolean
): string[] {
  const ent = enterprises.find((e) => e.id === enterpriseId);
  if (!ent) return [];
  return ent.brands
    .flatMap((b) => b.lobs)
    .filter((l) => {
      if (!l.consentId) return false;
      const status = resolveLobApiStatus(l);
      return activeOnly
        ? status === "active" || status === "pending"
        : status === "pending" || status === "revoked";
    })
    .map((l) => l.consentId!);
}

/** Map operator name from API to brand store key. */
export function operatorToBrandKey(operator: string): "jio" | "airtel" | "vi" | "generic" {
  const o = operator.toUpperCase();
  if (o.includes("JIO") || o.includes("RJIO")) return "jio";
  if (o.includes("AIRTEL")) return "airtel";
  if (o.includes("VODAFONE") || o === "VI" || o.includes("IDEA")) return "vi";
  return "generic";
}

/** Map tap_code from bootstrap to brand store key. */
export function tapCodeToBrandKey(tap: string): "jio" | "airtel" | "vi" | "generic" {
  const t = tap.toLowerCase();
  if (t.includes("jio")) return "jio";
  if (t.includes("airtel")) return "airtel";
  if (t.includes("vi") || t.includes("vodafone")) return "vi";
  return "generic";
}

/** Unmask bootstrap masked_mobile like **3210 → last 4 digits hint only. */
export function digitsFromMaskedMobile(masked: string): string {
  return masked.replace(/\D/g, "");
}
