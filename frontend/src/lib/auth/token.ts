const TOKEN_KEY = "tms_auth_token";
const USER_KEY = "tms_auth_user";
const COOKIE_KEY = "tms_token";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  profileImage?: string;
};

const isBrowser = () => typeof window !== "undefined";

const getCookie = (name: string): string | null => {
  if (!isBrowser()) return null;

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length < 2) return null;
  const last = parts.pop();
  if (!last) return null;
  return decodeURIComponent(last.split(";").shift() ?? "");
};

const setCookie = (name: string, value: string, maxAgeSeconds?: number): void => {
  if (!isBrowser()) return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const maxAge = maxAgeSeconds ? `; Max-Age=${maxAgeSeconds}` : "";
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; Path=/; SameSite=Strict${maxAge}${secure}`;
};

export const setStoredAuth = (
  token: string,
  user: StoredUser,
  rememberMe: boolean
): void => {
  if (!isBrowser()) return;

  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  setCookie(COOKIE_KEY, token, rememberMe ? 60 * 60 * 24 * 7 : undefined);
};

export const clearStoredAuth = (): void => {
  if (!isBrowser()) return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = `${COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Strict`;
};

export const getStoredToken = (): string | null => {
  if (!isBrowser()) return null;
  return localStorage.getItem(TOKEN_KEY) || getCookie(COOKIE_KEY);
};

export const getStoredUser = (): StoredUser | null => {
  if (!isBrowser()) return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
};

