
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService";

const AuthContext = createContext(null);

// ==================================
// Normalize User
// ==================================

const normalizeUser = (userData) => {
  if (!userData) return null;

  const validRoles = [
    "student",
    "department_admin",
    "super_admin",
  ];

  // Reject unsupported roles
  if (!validRoles.includes(userData.role)) {
    return null;
  }

  return {
    ...userData,
  };
};

// ==================================
// Auth Provider
// ==================================

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");

      return savedUser
        ? normalizeUser(JSON.parse(savedUser))
        : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // ==================================
  // Save User
  // ==================================

  const saveUser = useCallback((userData) => {
    const normalizedUser = normalizeUser(userData);

    if (!normalizedUser) {
      localStorage.removeItem("user");
      setUser(null);
      return null;
    }

    localStorage.setItem(
      "user",
      JSON.stringify(normalizedUser)
    );

    setUser(normalizedUser);

    return normalizedUser;
  }, []);

  // ==================================
  // Logout
  // ==================================

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // ==================================
  // Login
  // ==================================

  const login = useCallback(async (email, password) => {
    const data = await loginUser({
      email: email.toLowerCase().trim(),
      password,
    });

    const { token, user: userData } = data;

    if (!token || !userData) {
      throw new Error("Invalid login response");
    }

    const normalizedUser = normalizeUser(userData);

    if (!normalizedUser) {
      throw new Error("Invalid user role");
    }

    localStorage.setItem("token", token);
    saveUser(normalizedUser);

    return normalizedUser;
  }, [saveUser]);

  // ==================================
  // Register
  // ==================================

  const register = useCallback(async (userData) => {
    const data = await registerUser(userData);

    const {
      token,
      user: registeredUser,
    } = data;

    if (!token || !registeredUser) {
      throw new Error("Invalid registration response");
    }

    const normalizedUser = normalizeUser(registeredUser);

    if (!normalizedUser) {
      throw new Error("Invalid user role");
    }

    localStorage.setItem("token", token);
    saveUser(normalizedUser);

    return normalizedUser;
  }, [saveUser]);

  // ==================================
  // Get Current User
  // ==================================

  const fetchCurrentUser = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setUser(null);
      return null;
    }

    try {
      const data = await getCurrentUser();
      const currentUser = data.user;

      if (!currentUser) {
        throw new Error("User data not found");
      }

      const normalizedUser = normalizeUser(currentUser);

      if (!normalizedUser) {
        throw new Error("Invalid user role");
      }

      saveUser(normalizedUser);

      return normalizedUser;
    } catch (error) {
      logout();
      throw error;
    }
  }, [saveUser, logout]);

  // ==================================
  // Restore Session
  // ==================================

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        if (localStorage.getItem("token")) {
          await fetchCurrentUser();
        } else if (active) {
          setUser(null);
        }
      } catch (error) {
        console.error(
          "Session restoration failed:",
          error
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [fetchCurrentUser]);

  // ==================================
  // Update User Locally
  // ==================================

  const updateUser = useCallback((updatedData) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;

      const newUser = normalizeUser({
        ...currentUser,
        ...updatedData,
      });

      if (!newUser) return currentUser;

      localStorage.setItem(
        "user",
        JSON.stringify(newUser)
      );

      return newUser;
    });
  }, []);

  // ==================================
  // Authentication State
  // ==================================

  const isAuthenticated =
    !!user && !!localStorage.getItem("token");

  // ==================================
  // Memoized Context Value
  // ==================================

  const contextValue = useMemo(() => ({
    user,
    role: user?.role || null,
    managedDepartment: user?.managedDepartment || "",
    login,
    register,
    logout,
    updateUser,
    fetchCurrentUser,
    isAuthenticated,
    loading,
  }), [
    user,
    login,
    register,
    logout,
    updateUser,
    fetchCurrentUser,
    isAuthenticated,
    loading,
  ]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// ==================================
// Custom Hook
// ==================================

export function useAuth() {
  return useContext(AuthContext);
}
