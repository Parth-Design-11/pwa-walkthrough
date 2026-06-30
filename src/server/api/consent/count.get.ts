import { proxyWalletData, withIncomingQuery } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  const path = withIncomingQuery(event, "/consent/count");
  return proxyWalletData(event, path, { method: "GET" });
});
