import { proxyWalletData, withIncomingQuery } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  const path = withIncomingQuery(event, "/consent/categories");
  return proxyWalletData(event, path, { method: "GET" });
});
