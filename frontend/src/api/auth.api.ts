import api from "./axios";

export type UserRole =
  | "ADMIN"
  | "COORDINATOR"
  | "MONITOR";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
  accessToken: string;
  token?: string;
}

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

export async function loginUser(
  credentials: LoginRequest
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
}

/*
|--------------------------------------------------------------------------
| Register
|--------------------------------------------------------------------------
*/

export async function registerUser(
  userData: RegisterRequest
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/auth/register",
    userData
  );

  return response.data;
}

/*
|--------------------------------------------------------------------------
| Refresh session
|--------------------------------------------------------------------------
|
| The refresh token is NOT passed manually.
| The browser sends the HttpOnly cookie automatically.
|
*/

export async function refreshAccessToken(): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/auth/refresh"
  );

  return response.data;
}

/*
|--------------------------------------------------------------------------
| Get current authenticated user
|--------------------------------------------------------------------------
|
| GET /auth/me
|
| The access token is automatically attached by the
| Axios request interceptor.
|
*/

export async function getMe(): Promise<AuthUser> {
  const response = await api.get<{ user: AuthUser }>(
    "/auth/me"
  );

  return response.data.user;
}

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
|
| Backend invalidates the refresh-token session and clears
| the HttpOnly refresh cookie.
|
*/

export async function logoutUser(): Promise<void> {
  await api.post("/auth/logout");
}