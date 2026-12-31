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

// If the server says our login is no longer valid (401) while we hold a token, the session
// has expired. Clear it and tell the app, so the user is logged out cleanly everywhere.
// (Login and signup also use 401-free errors, so a wrong password never triggers this.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthForm = url.includes("/auth/login") || url.includes("/auth/signup");
    if (error.response?.status === 401 && localStorage.getItem("token") && !isAuthForm) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

// Turn any failed request into a readable message.
export function getErrorMessage(err, fallback = "Something went wrong") {
  if (err.response?.data?.error) return err.response.data.error;
  if (err.code === "ERR_NETWORK") return "Cannot reach the server. Is the backend running?";
  return fallback;
}

export default api;
