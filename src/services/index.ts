import { isUseMock } from "@/services/mockConfig";
import type {
  AppNotification,
  ActivityItem,
  Enterprise,
  Channel,
  Complaint,
  VerifyOtpInput,
  SendOtpInput,
  LobConsentDetail,
  RevokeReason,
  ConsentCounts,
  ConsentCategory,
} from "@/services/types";

export interface SetLobConsentInput {
  lobId: string;
  enabled: boolean;
  channels?: Channel[];
  /** Revoke reason id from GET /consent/revoke-reasons (required when revoking in real mode). */
  reasonId?: string;
}

/**
 * The data contract every screen depends on. Both the mock and real
 * implementations satisfy this interface, so screens never know which is active.
 *
 * Mutations resolve void on success and reject on failure; the caller (store)
 * applies optimistic state and reverts if the promise rejects.
 */
export interface ConsentApi {
  // Auth
  sendOtp(input: SendOtpInput): Promise<void>;
  verifyOtp(input: VerifyOtpInput): Promise<void>;
  // Reads
  getNotifications(): Promise<AppNotification[]>;
  getActivity(): Promise<ActivityItem[]>;
  getEnterprises(): Promise<Enterprise[]>;
  getComplaints(): Promise<Complaint[]>;
  getLobConsentDetail(lobId: string): Promise<LobConsentDetail>;
  getRevokeReasons(): Promise<RevokeReason[]>;
  getConsentCounts(): Promise<ConsentCounts>;
  getConsentCategories(): Promise<ConsentCategory[]>;
  submitComplaint(_input: { mode: string; description: string }): Promise<Complaint>;
  // Writes
  setLobConsent(input: SetLobConsentInput): Promise<void>;
  updateLobChannels(lobId: string, channels: Channel[]): Promise<void>;
  revokeBrand(brandId: string, reasonId?: string): Promise<void>;
  setEnterpriseConsent(enterpriseId: string, enabled: boolean, reasonId?: string): Promise<void>;
}

import { mockApi } from "@/services/mock";
import { realApi } from "@/services/real";

function resolveApi(): ConsentApi {
  return isUseMock() ? mockApi : realApi;
}

let cachedApi: ConsentApi | null = null;

function getApi(): ConsentApi {
  cachedApi ??= resolveApi();
  return cachedApi;
}

/** Single entry point. Switched by NUXT_PUBLIC_USE_MOCK (default: mock). */
export const api: ConsentApi = new Proxy({} as ConsentApi, {
  get(_target, prop: string | symbol) {
    const impl = getApi();
    const value = Reflect.get(impl, prop, impl);
    if (typeof value === "function") {
      return value.bind(impl);
    }
    return value;
  },
});

export type {
  AppNotification,
  ActivityItem,
  Enterprise,
  Complaint,
  VerifyOtpInput,
  SendOtpInput,
  LobConsentDetail,
  RevokeReason,
  ConsentCounts,
  ConsentCategory,
};
