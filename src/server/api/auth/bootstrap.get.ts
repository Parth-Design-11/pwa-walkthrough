import { setOtpFlowToken } from "../../utils/otpSession";
import { proxyWalletData, withIncomingQuery } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  const path = withIncomingQuery(event, "/auth/bootstrap");
  const data = await proxyWalletData<{
    otp_flow_token?: string;
    vapid_public_key: string;
    brand?: unknown;
    masked_mobile?: string | null;
    prefill_locked: boolean;
    prefill_code?: string | null;
  }>(event, path, { method: "GET" });

  if (data.otp_flow_token) {
    setOtpFlowToken(event, data.otp_flow_token);
  }

  const { otp_flow_token: _removed, ...safe } = data;
  return safe;
});
