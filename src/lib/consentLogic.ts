import type { Channel, Enterprise, LOB, Brand } from "@/services/types";

/** Human-readable status for a single LOB, including expiry math. */
export function getLobStatus(lob: LOB): { label: string; className: string } {
  if (!lob.consentEnabled) {
    return { label: "Opted-out", className: "text-destructive" };
  }
  if (!lob.validTill) {
    return { label: "Opted-in", className: "text-green-600" };
  }
  const expiry = new Date(lob.validTill);
  if (Number.isNaN(expiry.getTime())) {
    return { label: "Opted-in", className: "text-green-600" };
  }
  const diffDays = Math.ceil(
    (expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return { label: "Expired", className: "text-destructive" };
  if (diffDays <= 30)
    return { label: `Expiring in ${diffDays}d`, className: "text-orange-500" };
  return { label: `${diffDays} days to expire`, className: "text-green-600" };
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Recompute an enterprise's derived fields from its LOB consent state. */
export function recomputeEnterprise(ent: Enterprise): void {
  const lobs = ent.brands.flatMap((b) => b.lobs);
  const activeCount = lobs.filter((l) => l.consentEnabled).length;
  ent.activeConsents = activeCount;
  ent.revokedConsents = lobs.length - activeCount;

  const hadConsent = lobs.some((l) => l.consentDate);
  if (activeCount > 0) {
    ent.status = "active";
    ent.statusLabel = "Opted-in";
  } else if (hadConsent) {
    ent.status = "revoked";
    ent.statusLabel = "Opted-out";
  } else {
    ent.status = "pending";
    ent.statusLabel = "Pending";
  }
}

function findEnterpriseByLob(list: Enterprise[], lobId: string) {
  return list.find((e) =>
    e.brands.some((b) => b.lobs.some((l) => l.id === lobId))
  );
}

function grant(lob: LOB, channels: Channel[]): void {
  const now = new Date();
  const validTill = new Date(now.getTime() + 365 * 3 * 24 * 60 * 60 * 1000);
  lob.consentEnabled = true;
  lob.consentDate = formatDate(now);
  lob.validTill = formatDate(validTill);
  lob.preferredChannels = channels.length > 0 ? channels : ["SMS"];
}

function revoke(lob: LOB): void {
  lob.consentEnabled = false;
  lob.preferredChannels = [];
}

export function applyLobConsent(
  list: Enterprise[],
  lobId: string,
  enabled: boolean,
  channels: Channel[] = []
): void {
  const ent = findEnterpriseByLob(list, lobId);
  if (!ent) return;
  const lob = ent.brands.flatMap((b) => b.lobs).find((l) => l.id === lobId);
  if (!lob) return;
  if (enabled) grant(lob, channels);
  else revoke(lob);
  recomputeEnterprise(ent);
}

export function applyLobChannels(
  list: Enterprise[],
  lobId: string,
  channels: Channel[]
): void {
  const ent = findEnterpriseByLob(list, lobId);
  const lob = ent?.brands.flatMap((b) => b.lobs).find((l) => l.id === lobId);
  if (lob) lob.preferredChannels = channels;
}

export function applyBrandRevoke(list: Enterprise[], brandId: string): void {
  const ent = list.find((e) => e.brands.some((b) => b.id === brandId));
  if (!ent) return;
  const brand = ent.brands.find((b) => b.id === brandId);
  brand?.lobs.forEach(revoke);
  recomputeEnterprise(ent);
}

export function applyEnterpriseConsent(
  list: Enterprise[],
  enterpriseId: string,
  enabled: boolean
): void {
  const ent = list.find((e) => e.id === enterpriseId);
  if (!ent) return;
  ent.brands
    .flatMap((b) => b.lobs)
    .forEach((lob) => (enabled ? grant(lob, ["Both"]) : revoke(lob)));
  recomputeEnterprise(ent);
}

export function isBrandFullyOptedOut(brand: Brand): boolean {
  return brand.lobs.length > 0 && brand.lobs.every((l) => !l.consentEnabled);
}

export function hasAnyActiveLob(ent: Enterprise): boolean {
  return ent.brands.some((b) => b.lobs.some((l) => l.consentEnabled));
}

export function findLobById(list: Enterprise[], lobId: string): LOB | undefined {
  for (const ent of list) {
    for (const brand of ent.brands) {
      const lob = brand.lobs.find((l) => l.id === lobId);
      if (lob) return lob;
    }
  }
  return undefined;
}

export function findLobName(list: Enterprise[], lobId: string): string {
  return findLobById(list, lobId)?.name ?? "this business line";
}
