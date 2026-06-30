import { proxyWalletData } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  return proxyWalletData(event, "/consent/revoke-reasons", { method: "GET" });
});
