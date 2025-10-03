import axios, { AxiosRequestConfig } from "axios";

type UnauthorizedHandler = () => void;

const primaryBaseURL = import.meta.env.VITE_API_URL ?? "/api";
const fallbackBaseURL = import.meta.env.VITE_API_FALLBACK_URL ?? "http://localhost:8081/api";
const shouldUseFallback = primaryBaseURL.startsWith("/") && fallbackBaseURL;

export const api = axios.create({
  baseURL: primaryBaseURL,
  headers: {
    "Content-Type": "application/json"
  }
});

let currentToken: string | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;

type InternalRequestConfig = AxiosRequestConfig & { __retriedWithFallback?: boolean };

export function setAuthToken(token: string | null) {
  currentToken = token;
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export function onUnauthorized(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as InternalRequestConfig | undefined;

    const canRetryWithFallback = shouldUseFallback
      && !error.response
      && error.code === "ERR_NETWORK"
      && config
      && !config.__retriedWithFallback
      && api.defaults.baseURL === primaryBaseURL;

    if (canRetryWithFallback) {
      config.__retriedWithFallback = true;
      config.baseURL = fallbackBaseURL;
      api.defaults.baseURL = fallbackBaseURL;
      return api.request(config);
    }

    if (error.response?.status === 401 && currentToken) {
      currentToken = null;
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);
