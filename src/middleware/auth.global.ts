import { useAuthStore } from "@/stores/auth";
import { isUseMock } from "@/services/mockConfig";

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === "/__states" && !isUseMock()) {
    return navigateTo("/");
  }

  const auth = useAuthStore();
  if (!auth.sessionReady) {
    await auth.restoreSession();
  }

  if (!to.meta.public && !auth.loggedIn) {
    return navigateTo("/login");
  }

  if (to.path === "/login" && auth.loggedIn) {
    return navigateTo("/");
  }
});
