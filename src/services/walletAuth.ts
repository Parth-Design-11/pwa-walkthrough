import { apiRequest, apiRequestRaw } from "@/services/http";
import type {
  BootstrapData,
  BrandTheme,
  DndStatusData,
  MeData,
  OperatorData,
  SendOtpResponse,
  VerifyOtpData,
} from "@/services/openapiTypes";
import { setAccessToken, clearAccessToken } from "@/services/tokenStore";

/** Debug OTP when Wallet API runs with `APP_DEBUG=true` (see `openapi.yaml`). */
export const WALLET_DEBUG_OTP = "222222";

let bootstrapData: Omit<BootstrapData, "otp_flow_token"> | null = null;

export function getBootstrapData(): Omit<BootstrapData, "otp_flow_token"> | null {
  return bootstrapData;
}

export async function bootstrap(params?: {
  tap?: string;
  code?: string;
}): Promise<Omit<BootstrapData, "otp_flow_token">> {
  const query = new URLSearchParams();
  if (params?.tap) query.set("tap", params.tap);
  if (params?.code) query.set("code", params.code);
  const qs = query.toString();
  const path = qs ? `/auth/bootstrap?${qs}` : "/auth/bootstrap";
  bootstrapData = await apiRequest<Omit<BootstrapData, "otp_flow_token">>(path, {
    skipAuth: true,
  });
  return bootstrapData;
}

export async function sendOtp(mobile: string): Promise<void> {
  await apiRequestRaw<SendOtpResponse>("/auth/send-otp", {
    method: "POST",
    skipAuth: true,
    body: { mobile },
  });
}

export async function verifyOtp(mobile: string, otp: string): Promise<VerifyOtpData> {
  const data = await apiRequest<VerifyOtpData>("/auth/verify-otp", {
    method: "POST",
    skipAuth: true,
    body: { mobile, otp },
  });
  setAccessToken(data.access_token, data.expires_in);
  bootstrapData = null;
  return data;
}

export async function refresh(): Promise<void> {
  const data = await apiRequest<{ access_token: string; expires_in: number }>(
    "/auth/refresh",
    { method: "POST", skipAuth: true, skipRefresh: true }
  );
  setAccessToken(data.access_token, data.expires_in);
}

export async function me(): Promise<MeData> {
  return apiRequest<MeData>("/auth/me");
}

export async function logout(): Promise<void> {
  try {
    await apiRequest<{ redirect_url?: string }>("/auth/logout", { method: "POST" });
  } finally {
    clearAccessToken();
    bootstrapData = null;
  }
}

export async function getOperator(): Promise<OperatorData> {
  return apiRequest<OperatorData>("/operator");
}

export async function getDndStatus(): Promise<DndStatusData> {
  return apiRequest<DndStatusData>("/dnd/status", { method: "POST" });
}

export function getBootstrapBrand(): BrandTheme | null | undefined {
  return bootstrapData?.brand;
}

export function isPrefillLocked(): boolean {
  return bootstrapData?.prefill_locked ?? false;
}

export function getMaskedMobile(): string | null | undefined {
  return bootstrapData?.masked_mobile;
}
