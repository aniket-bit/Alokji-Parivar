import axios, { AxiosError } from "axios";
import { useAuthStore } from "@/store/useAuthStore";
import { resolveApiBaseUrl } from "@/lib/apiBaseUrl";

const baseURL = resolveApiBaseUrl();

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

function applyTokens(access: string, refresh: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("accessToken", access);
    window.localStorage.setItem("refreshToken", refresh);
  }
  useAuthStore.getState().updateTokens(access, refresh);
}

export function clearAuthSession() {
  useAuthStore.getState().clearSession();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:session-expired"));
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refresh = window.localStorage.getItem("refreshToken");
  if (!refresh) return null;
  try {
    const { data } = await axios.post(`${baseURL}/api/v1/auth/refresh`, {
      refresh_token: refresh,
    });
    const tokens = data.data?.tokens;
    if (tokens?.access_token && tokens?.refresh_token) {
      applyTokens(tokens.access_token, tokens.refresh_token);
      return tokens.access_token as string;
    }
  } catch {
    clearAuthSession();
  }
  return null;
}

export async function ensureAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const existing = window.localStorage.getItem("accessToken");
  if (existing) return existing;
  return refreshAccessToken();
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const apiMsg = error.response?.data?.message;
    if (typeof apiMsg === "string" && apiMsg.trim()) return apiMsg;
    if (status === 401) return "Your session expired. Please sign in again.";
    if (status === 403) return "You do not have permission for this action.";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config;
    if (!original || error.response?.status !== 401 || (original as { _retry?: boolean })._retry) {
      return Promise.reject(error);
    }
    (original as { _retry?: boolean })._retry = true;
    const token = await refreshAccessToken();
    if (token) {
      original.headers.Authorization = `Bearer ${token}`;
      return apiClient(original);
    }
    clearAuthSession();
    return Promise.reject(error);
  },
);
