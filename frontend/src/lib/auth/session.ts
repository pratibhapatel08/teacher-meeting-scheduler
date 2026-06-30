import { clearStoredAuth } from "./token";

let logoutHandler: (() => void) | null = null;
let isHandlingSessionExpiry = false;

export const registerLogoutHandler = (handler: () => void): void => {
  logoutHandler = handler;
};

export const handleSessionExpired = (reason?: string): void => {
  if (typeof window === "undefined" || isHandlingSessionExpiry) {
    return;
  }

  isHandlingSessionExpiry = true;
  clearStoredAuth();
  logoutHandler?.();

  const params = new URLSearchParams();
  if (reason) {
    params.set("reason", reason);
  }

  const query = params.toString();
  window.location.replace(query ? `/login?${query}` : "/login");
};

export const resetSessionExpiryGuard = (): void => {
  isHandlingSessionExpiry = false;
};
