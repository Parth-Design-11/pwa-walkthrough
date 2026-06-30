import { getOtpFlowToken } from "../../utils/otpSession";
import { proxyWalletRaw } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ mobile?: string; phone?: string }>(event);
  const mobile = body?.mobile ?? body?.phone;
  if (!mobile) {
    throw createError({
      statusCode: 400,
      statusMessage: "Mobile number is required.",
      data: { success: false, error: "Mobile number is required." },
    });
  }

  return proxyWalletRaw(event, "/auth/send-otp", {
    method: "POST",
    body: {
      mobile,
      otp_flow_token: getOtpFlowToken(event),
    },
  });
});
