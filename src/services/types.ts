/**
 * Single source of truth for domain types.
 *
 * These interfaces define the API contract: when the real backend is wired in
 * (services/real), its responses must be mapped into exactly these shapes so no
 * screen or composable needs to change. Do not redefine these types elsewhere.
 */

export type Channel = "SMS" | "Calls" | "Both";

export type ConsentStatus = "active" | "pending" | "revoked" | "expiring";

/** Line of Business — the smallest unit a consent applies to. */
export interface LOB {
  id: string;
  name: string;
  logo?: string;
  consentEnabled: boolean;
  consentDate: string;
  validTill: string;
  preferredChannels: Channel[];
  availableChannels: Channel[];
  perks: string[];
  /** Backend row id for the user's consent on this LOB (real API only). */
  consentId?: string;
}

export interface Brand {
  id: string;
  name: string;
  category: string;
  logo?: string;
  lobs: LOB[];
}

export interface EnterpriseTag {
  icon: string;
  label: string;
}

export interface Enterprise {
  id: string;
  name: string;
  logo?: string;
  industry: string;
  status: ConsentStatus;
  statusLabel: string;
  tags: EnterpriseTag[];
  contextInfo: string;
  activeConsents: number;
  revokedConsents: number;
  brands: Brand[];
}

export type ActivityAction =
  | "CONSENT GRANTED"
  | "CONSENT REVOKED"
  | "CONSENT RENEWED"
  | "PREFERENCE CHANGED"
  | "CHANNEL UPDATED";

export type ActivityActor = "SELF" | "ENTERPRISE";

export interface ActivityItem {
  id: string;
  enterpriseId: string;
  enterprise: string;
  logo?: string;
  lobLogo?: string;
  lobId?: string;
  action: ActivityAction;
  title: string;
  description: string;
  date: string;
  actor: ActivityActor;
  refId?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  logo?: string;
}

export type ComplaintStatus = "under_review" | "resolved" | "rejected";

export interface Complaint {
  id: string;
  mode: string;
  date: string;
  status: ComplaintStatus;
  description: string;
}

export interface VerifyOtpInput {
  phone: string;
  otp: string;
}

export interface SendOtpInput {
  /** 10-digit Indian mobile number without country code. */
  phone: string;
}

export type ConsentLifecycleAction = "OPT_IN" | "OPT_OUT" | "CHANNEL_UPDATE";

export interface ConsentLifecycleEvent {
  id: string;
  lobId: string;
  action: ConsentLifecycleAction;
  channels?: Channel[];
  reason?: string;
  date: string;
  actor: ActivityActor;
}

export interface LobConsentDetail {
  consentDate: string;
  validTill: string;
  lifecycle: ConsentLifecycleEvent[];
}

/** Revoke reason from GET /consent/revoke-reasons. */
export interface RevokeReason {
  id: string;
  reason: string;
}
