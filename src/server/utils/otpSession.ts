import type { H3Event } from "h3";

const OTP_COOKIE = "otp_flow_token";

export function setOtpFlowToken(event: H3Event, token: string): void {
  setCookie(event, OTP_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  });
}

export function getOtpFlowToken(event: H3Event): string {
  const token = getCookie(event, OTP_COOKIE);
  if (!token) {
    throw createError({
      statusCode: 400,
      statusMessage: "Login session not ready. Please refresh the page.",
      data: { success: false, error: "Login session not ready. Please refresh the page." },
    });
  }
  return token;
}

export function clearOtpFlowToken(event: H3Event): void {
  deleteCookie(event, OTP_COOKIE, { path: "/" });
}
