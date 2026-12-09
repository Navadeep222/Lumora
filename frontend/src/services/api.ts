import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
});

export default api;

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  if (error.response) {
    const detail = error.response.data?.detail ?? error.response.data?.message;
    if (typeof detail === "string" && detail.trim()) return detail;
    return `The server returned an error (${error.response.status}).`;
  }

  if (error.request) {
    return "Can't reach the LUMORA API. Make sure the backend is running at http://127.0.0.1:8000.";
  }

  return error.message || fallback;
}
