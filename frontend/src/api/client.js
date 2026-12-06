import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: false,
});

// Keep the bearer token in memory only. A page reload requires a fresh login.
// This avoids persisting a long-lived credential in browser-managed storage.
let authToken = null;

export function setAuthToken(token) {
  authToken = typeof token === "string" && token.length > 0 ? token : null;
}

export function clearAuthToken() {
  authToken = null;
}

client.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthToken();
      if (!["/login", "/register"].includes(window.location.pathname)) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export default client;
