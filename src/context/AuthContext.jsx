import { useCallback, useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

import apiClient from "../api/client";
import { AuthContext } from "./auth-context";

// Share an in-flight refresh request to avoid concurrent token rotations.
let refreshPromise = null;
let logoutPromise = null;

function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post("/auth/refresh")
      .then((response) => response.data.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function normalizeAuthUser(data) {
  if (!data) return null;
  const baseUser = data.user ?? data;
  const employee = data.employee ?? baseUser?.employee ?? null;

  if (!baseUser || typeof baseUser !== "object") return null;

  return {
    ...baseUser,
    ...(employee ? { employee } : {}),
    fullName:
      employee?.fullName ||
      baseUser.fullName ||
      baseUser.username ||
      "",
    profilePictureUrl:
      employee?.profilePictureUrl ||
      employee?.profilePicture ||
      employee?.avatarUrl ||
      baseUser.profilePictureUrl ||
      baseUser.profilePicture ||
      baseUser.avatarUrl ||
      null,
  };
}

async function fetchEnrichedMeUser() {
  const response = await apiClient.get("/auth/me");
  const rawMe = response.data?.data ?? response.data;
  const rawBaseUser = rawMe?.user ?? rawMe;

  if (!rawBaseUser || typeof rawBaseUser !== "object") return null;

  try {
    const profileResponse = await apiClient.get("/employees/me/profile");
    const profilePayload =
      profileResponse.data?.data ?? profileResponse.data;
    const profileEmployee =
      profilePayload?.employee ?? profilePayload?.profile ?? profilePayload;

    if (profileEmployee && typeof profileEmployee === "object") {
      return normalizeAuthUser({
        user: rawBaseUser,
        employee: profileEmployee,
      });
    }
  } catch {
    // Admin accounts without an employee record keep /auth/me user data
  }

  return normalizeAuthUser(rawMe);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [pendingPassword, setPendingPassword] = useState("");
  const [hasSkippedPasswordChange, setHasSkippedPasswordChange] =
    useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAuthenticated = Boolean(user && accessToken);

  const updateAccessToken = useCallback((token) => {
    setAccessToken(token);

    if (token) {
      apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete apiClient.defaults.headers.common.Authorization;
    }
  }, []);

  const clearAuth = useCallback(() => {
    updateAccessToken(null);
    setUser(null);
    setPendingPassword("");
    setHasSkippedPasswordChange(false);
  }, [updateAccessToken]);

  const refreshUser = useCallback(async () => {
    try {
      const enriched = await fetchEnrichedMeUser();
      if (enriched) {
        setUser(enriched);
      }
      return enriched;
    } catch {
      return null;
    }
  }, []);

  const skipPasswordChange = useCallback(() => {
    setHasSkippedPasswordChange(true);
  }, []);

  // Restore an existing session when the application starts.
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const session = await refreshSession();

        if (!session?.accessToken) {
          throw new Error("No valid access token returned.");
        }

        const token = session.accessToken;

        apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;

        const currentUser = await fetchEnrichedMeUser();

        if (isMounted) {
          setAccessToken(token);
          setUser(currentUser);
        }
      } catch {
        if (isMounted) {
          clearAuth();
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [clearAuth]);

  // Authenticate a user.
  const login = useCallback(
    async ({ username, password }) => {
      const response = await apiClient.post("/auth/login", {
        username,
        password,
      });

      const data = response.data?.data ?? response.data;
      const token = data.accessToken;
      let authenticatedUser = normalizeAuthUser(data);

      updateAccessToken(token);

      try {
        const enrichedUser = await fetchEnrichedMeUser();
        if (enrichedUser) {
          authenticatedUser = enrichedUser;
        }
      } catch {
        // Keep user payload returned by /auth/login
      }

      setUser(authenticatedUser);
      setHasSkippedPasswordChange(false);
      setPendingPassword(
        authenticatedUser?.mustChangePassword ? password : "",
      );

      return authenticatedUser;
    },
    [updateAccessToken],
  );

  // Update password using in-memory temporary password (or fallback Current Password input).
  const changePassword = useCallback(
    async ({ currentPassword, newPassword, confirmPassword }) => {
      const resolvedCurrentPassword = currentPassword || pendingPassword;

      await apiClient.post("/auth/change-password", {
        currentPassword: resolvedCurrentPassword,
        newPassword,
        confirmPassword,
      });

      setPendingPassword("");
      setHasSkippedPasswordChange(false);

      try {
        const updatedUser = await fetchEnrichedMeUser();
        setUser(updatedUser);
        return updatedUser;
      } catch {
        const fallbackUser = user
          ? { ...user, mustChangePassword: false }
          : null;
        setUser(fallbackUser);
        return fallbackUser;
      }
    },
    [pendingPassword, user],
  );

  // Revoke the session and clear local authentication state.
  const logout = useCallback(async () => {
    if (logoutPromise) return logoutPromise;

    setIsLoggingOut(true);

    logoutPromise = apiClient
      .post("/auth/logout")
      .finally(() => {
        clearAuth();
        setIsLoggingOut(false);
        logoutPromise = null;
      });

    return logoutPromise;
  }, [clearAuth]);

  const value = {
    user,
    accessToken,
    isAuthenticated,
    isInitializing,
    isLoggingOut,
    hasPendingPassword: Boolean(pendingPassword),
    hasSkippedPasswordChange,
    login,
    changePassword,
    skipPasswordChange,
    refreshUser,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}

      {isLoggingOut && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] bg-[#F8FAFC] flex flex-col items-center justify-center p-4"
        >
          <LoaderCircle className="w-7 h-7 text-[#1E3247] animate-spin" />
          <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">
            Signing out...
          </p>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Ending your session safely
          </p>
        </div>
      )}
    </AuthContext.Provider>
  );
}