import axios from "axios";

import { resolveApiBaseUrl } from "@/lib/apiBaseUrl";

const baseURL = resolveApiBaseUrl();

export const partnerApi = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

partnerApi.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("partnerAccessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});
