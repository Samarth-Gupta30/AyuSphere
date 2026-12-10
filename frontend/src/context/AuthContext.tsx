import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  loginUser,
  registerUser,
  refreshAccessToken,
  logoutUser,
  getMe,
  type AuthUser,
  type LoginRequest,
  type RegisterRequest,
} from "../api/auth.api";

import {
  clearAccessToken,
  setAccessToken,
} from "../api/axios";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;

  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);

  /*
  |--------------------------------------------------------------------------
  | Access token
  |--------------------------------------------------------------------------
  |
  | Access token exists only in React memory.
  | It is never stored in localStorage/sessionStorage.
  |
  */

  const [token, setToken] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  /*
  |--------------------------------------------------------------------------
  | Clear authentication state
  |--------------------------------------------------------------------------
  */

  const clearAuthState = () => {
    clearAccessToken();
    setToken(null);
    setUser(null);

    /*
    activeTrialId is UI state, not authentication state.
    Clear it because there is no reason to retain the previous
    user's selected trial after logout.
    */

    localStorage.removeItem("activeTrialId");
  };

  /*
  |--------------------------------------------------------------------------
  | Restore session
  |--------------------------------------------------------------------------
  |
  | When the browser page is refreshed:
  |
  | 1. React memory is lost.
  | 2. Access token is therefore gone.
  | 3. HttpOnly refresh cookie still exists.
  | 4. /refresh gives us a new access token.
  | 5. /me gives us the current authenticated user.
  |
  */

  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      /*
      |----------------------------------------------------------------------
      | Step 1: Refresh access token
      |----------------------------------------------------------------------
      */

      const response = await refreshAccessToken();

      const nextToken =
        response.accessToken ??
        response.token ??
        null;

      if (!nextToken) {
        clearAuthState();
        return false;
      }

      /*
      |----------------------------------------------------------------------
      | Step 2: Store new access token in memory
      |----------------------------------------------------------------------
      */

      setAccessToken(nextToken);
      setToken(nextToken);

      /*
      |----------------------------------------------------------------------
      | Step 3: Get current user from /me
      |----------------------------------------------------------------------
      |
      | We intentionally use /me as the authoritative source for
      | the current user's information.
      |
      */

      const currentUser = await getMe();

      if (!currentUser) {
        clearAuthState();
        return false;
      }

      setUser(currentUser);

      return true;
    } catch {
      clearAuthState();
      return false;
    }
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Restore authentication after browser refresh
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const restoreSession = async () => {
      try {
        await refreshSession();
      } finally {
        setLoading(false);
      }
    };

    void restoreSession();
  }, [refreshSession]);

  /*
  |--------------------------------------------------------------------------
  | Login
  |--------------------------------------------------------------------------
  */

  const login = async (
    data: LoginRequest
  ): Promise<void> => {
    const response = await loginUser(data);

    const nextToken =
      response.accessToken ??
      response.token ??
      null;

    const nextUser = response.user ?? null;

    if (!nextToken || !nextUser) {
      throw new Error(
        "Authentication response was invalid"
      );
    }

    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  /*
  |--------------------------------------------------------------------------
  | Register
  |--------------------------------------------------------------------------
  */

  const register = async (
    data: RegisterRequest
  ): Promise<void> => {
    const response = await registerUser(data);

    const nextToken =
      response.accessToken ??
      response.token ??
      null;

    const nextUser = response.user ?? null;

    if (!nextToken || !nextUser) {
      throw new Error(
        "Authentication response was invalid"
      );
    }

    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  /*
  |--------------------------------------------------------------------------
  | Logout
  |--------------------------------------------------------------------------
  |
  | Backend logout:
  |
  | 1. Reads HttpOnly refresh cookie
  | 2. Finds the session
  | 3. Marks it invalid
  | 4. Clears refresh cookie
  |
  | Then frontend clears its in-memory access token and user.
  |
  */

  const logout = async (): Promise<void> => {
    try {
      await logoutUser();
    } finally {
      clearAuthState();
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated:
      !!token && !!user,
    loading,
    login,
    register,
    logout,
    refreshSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}