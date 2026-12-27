import axios from "axios";

// Local dev falls back to localhost. On Vercel, set VITE_API_URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach the login token (if any) to every request automatically.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any failed request into a readable message.
export function getErrorMessage(err, fallback = "Something went wrong") {
  if (err.response?.data?.error) return err.response.data.error;
  if (err.code === "ERR_NETWORK") return "Cannot reach the server. Is the backend running?";
  return fallback;
}

export default api;
