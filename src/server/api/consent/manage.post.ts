import { proxyWalletData } from "../../utils/walletClient";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return proxyWalletData(event, "/consent/manage", {
    method: "POST",
    body,
  });
});
