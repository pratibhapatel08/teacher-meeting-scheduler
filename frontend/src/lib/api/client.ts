import axios from "axios";
import { getStoredToken } from "../auth/token";
import { handleSessionExpired } from "../auth/session";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 401) {
        handleSessionExpired("expired");
      }

      if (status === 403 && typeof window !== "undefined") {
        window.location.replace("/unauthorized");
      }
    }

    return Promise.reject(error);
  }
);
