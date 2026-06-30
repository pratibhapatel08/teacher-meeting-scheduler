"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { MotionConfig } from "framer-motion";
import { store } from "../store";
import { getStoredToken, getStoredUser } from "../lib/auth/token";
import { hydrateAuth, logout } from "../store/slices/authSlice";
import { useAppSelector } from "../store/hooks";
import {
  registerLogoutHandler,
  resetSessionExpiryGuard,
} from "../lib/auth/session";

function AuthHydrationGate({ children }: { children: React.ReactNode }) {
  const hydrated = useAppSelector((state) => state.auth.hydrated);

  if (!hydrated) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center bg-background"
        role="status"
        aria-live="polite"
        aria-label="Loading application"
      >
        <div className="flex items-center gap-3 text-sm text-(--muted-fg)">
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-b-transparent"
            aria-hidden="true"
          />
          Loading...
        </div>
      </div>
    );
  }

  return children;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    registerLogoutHandler(() => {
      store.dispatch(logout());
    });

    const token = getStoredToken();
    const user = getStoredUser();
    store.dispatch(hydrateAuth({ token, user }));
    resetSessionExpiryGuard();
  }, []);

  return (
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <AuthHydrationGate>{children}</AuthHydrationGate>
      </MotionConfig>
    </Provider>
  );
}
