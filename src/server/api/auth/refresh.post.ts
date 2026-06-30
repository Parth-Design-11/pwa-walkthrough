import { proxyWalletData } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  return proxyWalletData(event, "/auth/refresh", {
    method: "POST",
  });
});
