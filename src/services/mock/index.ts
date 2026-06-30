import { simulateRequest } from "@/services/mockConfig";
import { InvalidPhoneError, OtpInvalidError, FeatureUnavailableError } from "@/services/errors";
import { isValidIndianPhone } from "@/lib/phoneUtils";
import { deriveConsentCounts } from "@/lib/consentLogic";
import {
  enterprises,
  activityLog,
  notifications,
  complaints,
} from "@/data/mockData";
import type { ConsentApi } from "@/services";
import { assertCanOptOut, recordOptOuts } from "@/services/mock/optOutLimit";
import {
  appendLifecycleEvent,
  buildLobConsentDetail,
  lobIdsForBrand,
  lobIdsForEnterprise,
} from "@/services/mock/lobConsentDetail";

/** Demo OTP accepted in mock mode. Any other 6-digit code triggers OtpInvalidError. */
const MOCK_VALID_OTP = "123456";

function formatNow(): string {
  const d = new Date();
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }) + ` • ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

/**
 * Simulate a network write: applies latency and honors ?mockState=error /
 * ?mockFailRate so mutation error/Retry flows can be exercised too. The store
 * owns the actual (optimistic) data change.
 */
const simulateWrite = (fn?: () => void) =>
  simulateRequest<void>(() => {
    fn?.();
  });

/** Mock implementation: serves local data with simulated latency/errors/empties. */
export const mockApi: ConsentApi = {
  sendOtp: ({ phone }) =>
    simulateRequest(() => {
      if (!isValidIndianPhone(phone)) {
        throw new InvalidPhoneError();
      }
    }),

  verifyOtp: ({ otp }) =>
    simulateRequest(() => {
      if (otp !== MOCK_VALID_OTP) {
        throw new OtpInvalidError();
      }
    }),

  getNotifications: () => simulateRequest(() => notifications, []),
  getActivity: () => simulateRequest(() => activityLog, []),
  getEnterprises: () => simulateRequest(() => enterprises, []),
  getComplaints: () => simulateRequest(() => complaints, []),

  getLobConsentDetail: (lobId) =>
    simulateRequest(() => {
      const detail = buildLobConsentDetail(lobId);
      if (!detail) throw new Error("LOB not found");
      return detail;
    }),

  getRevokeReasons: () =>
    simulateRequest(() => [
      { id: "1", reason: "I receive too many messages or calls" },
      { id: "2", reason: "I no longer use this service or product" },
      { id: "3", reason: "I don't recall giving this consent" },
    ]),

  getConsentCounts: () =>
    simulateRequest(() => deriveConsentCounts(enterprises)),

  getConsentCategories: () =>
    simulateRequest(() => {
      const names = [...new Set(enterprises.map((e) => e.industry).filter(Boolean))];
      return names.map((name, index) => ({ id: index + 1, name }));
    }),

  submitComplaint: ({ mode, description }) =>
    simulateRequest(() => {
      const id = `CMP-${Date.now().toString(36).toUpperCase()}`;
      const complaint = {
        id,
        mode,
        description,
        date: formatNow(),
        status: "under_review" as const,
      };
      complaints.unshift(complaint);
      return complaint;
    }),

  setLobConsent: ({ lobId, enabled, channels, reasonId }) =>
    simulateWrite(() => {
      if (!enabled) {
        assertCanOptOut([lobId]);
        recordOptOuts([lobId]);
        appendLifecycleEvent({
          id: `lc-${Date.now()}-${lobId}`,
          lobId,
          action: "OPT_OUT",
          reason: reasonId,
          date: formatNow(),
          actor: "SELF",
        });
      } else {
        appendLifecycleEvent({
          id: `lc-${Date.now()}-${lobId}`,
          lobId,
          action: "OPT_IN",
          channels: channels ?? ["SMS"],
          date: formatNow(),
          actor: "SELF",
        });
      }
    }),

  updateLobChannels: (lobId, channels) =>
    simulateWrite(() => {
      appendLifecycleEvent({
        id: `lc-${Date.now()}-${lobId}`,
        lobId,
        action: "CHANNEL_UPDATE",
        channels,
        date: formatNow(),
        actor: "SELF",
      });
    }),

  revokeBrand: (brandId, reasonId) =>
    simulateWrite(() => {
      const ids = lobIdsForBrand(brandId);
      assertCanOptOut(ids);
      recordOptOuts(ids);
      for (const lobId of ids) {
        appendLifecycleEvent({
          id: `lc-${Date.now()}-${lobId}`,
          lobId,
          action: "OPT_OUT",
          reason: reasonId,
          date: formatNow(),
          actor: "SELF",
        });
      }
    }),

  setEnterpriseConsent: (enterpriseId, enabled, reasonId) =>
    simulateWrite(() => {
      if (!enabled) {
        const ids = lobIdsForEnterprise(enterpriseId);
        assertCanOptOut(ids);
        recordOptOuts(ids);
        for (const lobId of ids) {
          appendLifecycleEvent({
            id: `lc-${Date.now()}-${lobId}`,
            lobId,
            action: "OPT_OUT",
            reason: reasonId,
            date: formatNow(),
            actor: "SELF",
          });
        }
      } else {
        const ids = lobIdsForEnterprise(enterpriseId, false);
        for (const lobId of ids) {
          appendLifecycleEvent({
            id: `lc-${Date.now()}-${lobId}`,
            lobId,
            action: "OPT_IN",
            date: formatNow(),
            actor: "SELF",
          });
        }
      }
    }),
};
