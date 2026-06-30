/** DTO shapes mirroring openapi.yaml — not used in UI directly. */

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  error: string;
}

export interface ApiSuccessSimple {
  success: true;
  message?: string;
}

export interface BrandTheme {
  tap_code: string;
  display_name: string;
  primary_color: string;
  primary_dark: string;
  gradient_start: string;
  gradient_end: string;
  card_color?: string | null;
  logo_url?: string | null;
}

export interface BootstrapData {
  otp_flow_token: string;
  vapid_public_key: string;
  brand?: BrandTheme | null;
  masked_mobile?: string | null;
  prefill_locked: boolean;
  prefill_code?: string | null;
}

export interface SendOtpRequest {
  mobile: string;
  otp_flow_token: string;
}

export interface SendOtpResponse extends ApiSuccessSimple {
  isotp: 1;
}

export interface VerifyOtpRequest {
  mobile: string;
  otp: string;
  otp_flow_token: string;
}

export interface AuthUserData {
  mobile_masked: string;
  tap_code?: string | null;
}

export interface VerifyOtpData {
  access_token: string;
  expires_in: number;
  user: AuthUserData;
}

export interface RefreshData {
  access_token: string;
  expires_in: number;
}

export interface MeData {
  authenticated: true;
  mobile_masked?: string | null;
  tap_code?: string | null;
  explainer_seen: boolean;
  passkey_enrolled?: boolean;
}

export interface DndStatusData {
  msisdn: string;
  dnd_type: 1 | 2 | 3 | 4;
  dnd_status: "FullDnd" | "Promo" | "PartialDnd" | "NotInDnd";
}

export interface OperatorData {
  operator_id: number;
  operator: string;
  circle_id?: number;
  source: "mnp" | "series";
}

export interface ConsentCountData {
  msisdn_hash: string;
  counts: {
    pending: number;
    approved: number;
    revoked: number;
    total: number;
  };
}

export interface ConsentCategory {
  id: number;
  name: string;
}

export interface ConsentCategoriesData {
  msisdn_hash: string;
  categories: ConsentCategory[];
}

export interface ConsentBrandCount {
  brand_name: string;
  consents_count: number;
}

export interface ConsentRecord {
  pe_id: string;
  entity_name: string;
  consent_id: string;
  lob_id: string;
  brand_name: string;
  lob_name: string;
  channels: number[];
  channel_labels: string[];
  status: number | null;
  status_label: string;
}

export interface ConsentDetailData {
  summary: {
    consents_count: number;
    entity_count: number;
    brand_count: number;
    applied_filters: { entity_id: string; search: string };
  };
  brands: ConsentBrandCount[];
  consents: ConsentRecord[];
}

export interface RevokeReason {
  id: string;
  reason: string;
}

export interface RevokeReasonsData {
  reasons: RevokeReason[];
}

export type ConsentHistoryAction = "update_channel" | "update_status";

export interface ConsentHistoryEntry {
  id: string;
  consent_id: string;
  lob_id: string;
  pe_id: string;
  action: ConsentHistoryAction;
  old_value: string;
  old_label: string;
  new_value: string;
  new_label: string;
  reason_id?: string;
  reason_text?: string;
  created_at: string;
}

export interface ConsentHistoryData {
  consent_id?: string;
  count: number;
  history: ConsentHistoryEntry[];
}

export interface Entity {
  pe_id: string;
  name: string;
  brands: string[];
  brand_count: number;
  consents_count: number;
}

export interface EntityListData {
  entities: Entity[];
  pagination: {
    per_page: number;
    has_more: boolean;
    next_cursor: string | null;
  };
}

export type ConsentManageAction = "update_channel" | "update_status";
export type ConsentManageChannel = "sms" | "voice" | "both";
export type ConsentManageStatus = "active" | "revoke";

export interface ConsentManageRequest {
  consent_id: string;
  action: ConsentManageAction;
  channel?: ConsentManageChannel;
  status?: ConsentManageStatus;
  reason_id?: string;
}

export interface ConsentManageResponse {
  consent_id: string;
  lob_id: string;
  action: ConsentManageAction;
  channels?: string;
  channel_labels?: string[];
  status?: number;
  status_label?: string;
}
