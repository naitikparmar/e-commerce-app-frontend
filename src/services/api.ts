import axios from "axios";

export const api = axios.create({
  // If VITE_API_BASE_URL is set, use it. Otherwise use relative `/api/...`
  // and let Vite proxy forward to BE (better for ngrok sharing).
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "",
});

export function setAuthToken(token: string | null): void {
  if (!token) {
    delete api.defaults.headers.common.Authorization;
    return;
  }
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}
