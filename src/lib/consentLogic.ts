import type { Channel, Enterprise, LOB, Brand, ConsentCounts } from "@/services/types";

/** Resolve API/mock LOB status for counts and bulk actions. */
export function resolveLobApiStatus(lob: LOB): "pending" | "active" | "revoked" {
  if (lob.apiStatus) return lob.apiStatus;
  if (lob.consentEnabled) return "active";
  if (lob.consentDate) return "revoked";
  return "pending";
}

/** Derive consent counts from assembled enterprises (mock / fallback). */
export function deriveConsentCounts(enterprises: Enterprise[]): ConsentCounts {
  let pending = 0;
  let approved = 0;
  let revoked = 0;
  for (const ent of enterprises) {
    for (const brand of ent.brands) {
      for (const lob of brand.lobs) {
        const status = resolveLobApiStatus(lob);
        if (status === "active") approved++;
        else if (status === "revoked") revoked++;
        else pending++;
      }
    }
  }
  return { pending, approved, revoked, total: pending + approved + revoked };
}

export function getLobStatus(lob: LOB): { label: string; className: string } {
  const status = resolveLobApiStatus(lob);
  if (status === "pending") {
    return { label: lob.statusLabel || "Pending", className: "text-primary" };
  }
  if (status === "revoked") {
    return { label: lob.statusLabel || "Opted-out", className: "text-destructive" };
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
  const activeCount = lobs.filter((l) => resolveLobApiStatus(l) === "active").length;
  const pendingCount = lobs.filter((l) => resolveLobApiStatus(l) === "pending").length;
  const revokedCount = lobs.filter((l) => resolveLobApiStatus(l) === "revoked").length;

  ent.activeConsents = activeCount;
  ent.revokedConsents = revokedCount;

  if (activeCount > 0) {
    ent.status = "active";
    ent.statusLabel = "Opted-in";
  } else if (pendingCount > 0) {
    ent.status = "pending";
    ent.statusLabel = "Pending";
  } else if (revokedCount > 0) {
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

export function findLobContext(
  list: Enterprise[],
  lobId: string
): { enterprise: Enterprise; brand: Brand; lob: LOB } | undefined {
  for (const enterprise of list) {
    for (const brand of enterprise.brands) {
      const lob = brand.lobs.find((l) => l.id === lobId);
      if (lob) return { enterprise, brand, lob };
    }
  }
  return undefined;
}

function grant(lob: LOB, channels: Channel[]): void {
  const now = new Date();
  const validTill = new Date(now.getTime() + 365 * 3 * 24 * 60 * 60 * 1000);
  lob.consentEnabled = true;
  lob.apiStatus = "active";
  lob.consentDate = formatDate(now);
  lob.validTill = formatDate(validTill);
  lob.preferredChannels = channels.length > 0 ? channels : ["SMS"];
}

function revoke(lob: LOB): void {
  lob.consentEnabled = false;
  lob.apiStatus = "revoked";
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
