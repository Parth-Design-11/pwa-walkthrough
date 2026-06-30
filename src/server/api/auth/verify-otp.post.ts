import { clearOtpFlowToken, getOtpFlowToken } from "../../utils/otpSession";
import { proxyWalletData } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ mobile?: string; phone?: string; otp: string }>(event);
  const mobile = body?.mobile ?? body?.phone;
  if (!mobile || !body?.otp) {
    throw createError({
      statusCode: 400,
      statusMessage: "Mobile number and OTP are required.",
      data: { success: false, error: "Mobile number and OTP are required." },
    });
  }

  const data = await proxyWalletData(event, "/auth/verify-otp", {
    method: "POST",
    body: {
      mobile,
      otp: body.otp,
      otp_flow_token: getOtpFlowToken(event),
    },
  });

  clearOtpFlowToken(event);
  return data;
});
