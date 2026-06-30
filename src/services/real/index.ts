import { apiRequest } from "@/services/http";
import {
  consentIdsForBrand,
  consentIdsForEnterprise,
  channelsToManageValue,
  findConsentId,
  historyToActivity,
  historyToLobConsentDetail,
  mapEntityToEnterprise,
} from "@/services/mappers";
import { findLobById, deriveConsentCounts } from "@/lib/consentLogic";
import { FeatureUnavailableError } from "@/services/errors";
import type {
  ConsentDetailData,
  ConsentManageRequest,
  EntityListData,
  ConsentHistoryData,
  RevokeReasonsData,
  ConsentCountData,
  ConsentCategoriesData,
} from "@/services/openapiTypes";
import * as walletAuth from "@/services/walletAuth";
import type { ConsentApi } from "@/services";
import type { Enterprise } from "@/services/types";

/** Cached enterprises from last getEnterprises() for consent_id lookups. */
let enterpriseCache: Enterprise[] = [];

async function fetchAllEntities(): Promise<EntityListData["entities"]> {
  const all: EntityListData["entities"] = [];
  let cursor: string | undefined;
  do {
    const qs = new URLSearchParams({ per_page: "100" });
    if (cursor) qs.set("cursor", cursor);
    const page = await apiRequest<EntityListData>(`/entities?${qs}`);
    all.push(...page.entities);
    cursor = page.pagination.has_more ? page.pagination.next_cursor ?? undefined : undefined;
  } while (cursor);
  return all;
}

async function fetchConsentDetails(entityId: string): Promise<ConsentDetailData> {
  const qs = new URLSearchParams({ entity_id: entityId });
  return apiRequest<ConsentDetailData>(`/consent/details?${qs}`);
}

async function loadEnterprises(): Promise<Enterprise[]> {
  const entities = await fetchAllEntities();
  const enterprises: Enterprise[] = [];
  for (const entity of entities) {
    try {
      const details = await fetchConsentDetails(entity.pe_id);
      enterprises.push(mapEntityToEnterprise(entity, details.consents));
    } catch {
      enterprises.push(mapEntityToEnterprise(entity, []));
    }
  }
  enterpriseCache = enterprises;
  return enterprises;
}

async function manageConsent(body: ConsentManageRequest): Promise<void> {
  await apiRequest("/consent/manage", { method: "POST", body });
}

export const realApi: ConsentApi = {
  sendOtp: ({ phone }) => walletAuth.sendOtp(phone),

  verifyOtp: async ({ phone, otp }) => {
    await walletAuth.verifyOtp(phone, otp);
  },

  getNotifications: async () => [],

  getComplaints: async () => [],

  getEnterprises: () => loadEnterprises(),

  getActivity: async () => {
    const data = await apiRequest<ConsentHistoryData>("/consent/history?limit=200");
    const nameMap = new Map(enterpriseCache.map((e) => [e.id, e.name]));
    return historyToActivity(data.history, nameMap);
  },

  getLobConsentDetail: async (lobId) => {
    const consentId = findConsentId(enterpriseCache, lobId);
    if (!consentId) {
      throw new Error("Consent not found for this line of business.");
    }
    const lob = findLobById(enterpriseCache, lobId);
    const qs = new URLSearchParams({ consent_id: consentId, limit: "50" });
    const data = await apiRequest<ConsentHistoryData>(`/consent/history?${qs}`);
    return historyToLobConsentDetail(data.history, lobId, {
      apiStatus: lob?.apiStatus,
    });
  },

  getRevokeReasons: async () => {
    const data = await apiRequest<RevokeReasonsData>("/consent/revoke-reasons");
    return data.reasons;
  },

  getConsentCounts: async () => {
    const data = await apiRequest<ConsentCountData>("/consent/count");
    return {
      pending: data.counts.pending,
      approved: data.counts.approved,
      revoked: data.counts.revoked,
      total: data.counts.total,
    };
  },

  getConsentCategories: async () => {
    const data = await apiRequest<ConsentCategoriesData>("/consent/categories");
    return data.categories;
  },

  submitComplaint: async () => {
    throw new FeatureUnavailableError("Complaints are not available yet.");
  },

  setLobConsent: async ({ lobId, enabled, channels, reasonId }) => {
    const consentId = findConsentId(enterpriseCache, lobId);
    if (!consentId) throw new Error("Consent not found for this line of business.");

    if (enabled) {
      await manageConsent({
        consent_id: consentId,
        action: "update_status",
        status: "active",
      });
      if (channels?.length) {
        await manageConsent({
          consent_id: consentId,
          action: "update_channel",
          channel: channelsToManageValue(channels),
        });
      }
    } else {
      if (!reasonId) throw new Error("A revoke reason is required.");
      await manageConsent({
        consent_id: consentId,
        action: "update_status",
        status: "revoke",
        reason_id: reasonId,
      });
    }
  },

  updateLobChannels: async (lobId, channels) => {
    const consentId = findConsentId(enterpriseCache, lobId);
    if (!consentId) throw new Error("Consent not found for this line of business.");
    await manageConsent({
      consent_id: consentId,
      action: "update_channel",
      channel: channelsToManageValue(channels),
    });
  },

  revokeBrand: async (brandId, reasonId) => {
    if (!reasonId) throw new Error("A revoke reason is required.");
    const ids = consentIdsForBrand(enterpriseCache, brandId);
    for (const consentId of ids) {
      await manageConsent({
        consent_id: consentId,
        action: "update_status",
        status: "revoke",
        reason_id: reasonId,
      });
    }
  },

  setEnterpriseConsent: async (enterpriseId, enabled, reasonId) => {
    if (enabled) {
      const ids = consentIdsForEnterprise(enterpriseCache, enterpriseId, false);
      for (const consentId of ids) {
        await manageConsent({
          consent_id: consentId,
          action: "update_status",
          status: "active",
        });
      }
    } else {
      if (!reasonId) throw new Error("A revoke reason is required.");
      const ids = consentIdsForEnterprise(enterpriseCache, enterpriseId, true);
      for (const consentId of ids) {
        await manageConsent({
          consent_id: consentId,
          action: "update_status",
          status: "revoke",
          reason_id: reasonId,
        });
      }
    }
  },
};

/** Expose cache refresh for store reload after mutations. */
export function clearEnterpriseCache(): void {
  enterpriseCache = [];
}
