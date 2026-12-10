import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/*
|--------------------------------------------------------------------------
| In-memory access token
|--------------------------------------------------------------------------
| The access token is intentionally NOT stored in localStorage/sessionStorage.
| It disappears when the browser tab is closed.
*/

let accessToken: string | null = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function clearAccessToken() {
  accessToken = null;
}

/*
|--------------------------------------------------------------------------
| Refresh coordination
|--------------------------------------------------------------------------
| If multiple API requests receive 401 at the same time, only one refresh
| request is sent. The other requests wait for that refresh to finish.
*/

let isRefreshing = false;

type FailedRequest = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

let failedQueue: FailedRequest[] = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else if (token) {
      resolve(token);
    } else {
      reject(new Error("Access token refresh failed"));
    }
  });

  failedQueue = [];
}

/*
|--------------------------------------------------------------------------
| Request interceptor
|--------------------------------------------------------------------------
*/

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/*
|--------------------------------------------------------------------------
| Response interceptor
|--------------------------------------------------------------------------
*/

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & {
          _retry?: boolean;
        })
      | undefined;

    /*
    |--------------------------------------------------------------------------
    | Only handle 401 responses
    |--------------------------------------------------------------------------
    */

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    /*
    |--------------------------------------------------------------------------
    | Never try to refresh the refresh endpoint itself
    |--------------------------------------------------------------------------
    */

    if (originalRequest.url?.includes("/auth/refresh")) {
      clearAccessToken();
      return Promise.reject(error);
    }

    /*
    |--------------------------------------------------------------------------
    | If another request is already refreshing, wait for it
    |--------------------------------------------------------------------------
    */

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({
          resolve,
          reject,
        });
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return api(originalRequest);
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Start refresh
    |--------------------------------------------------------------------------
    */

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      /*
      HttpOnly refresh cookie is automatically sent because
      withCredentials: true is enabled.
      */

      const response = await api.post("/auth/refresh");

      const newToken =
        response.data.accessToken ??
        response.data.token ??
        null;

      if (!newToken) {
        throw new Error("Refresh response did not contain an access token");
      }

      setAccessToken(newToken);

      processQueue(null, newToken);

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearAccessToken();

      processQueue(refreshError, null);

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;