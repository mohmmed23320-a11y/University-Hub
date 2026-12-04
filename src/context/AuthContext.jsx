
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService";

const AuthContext = createContext();

const normalizeUser = (userData) => {
  if (!userData) return null;

  let role = userData.role;

  // Legacy role compatibility
  if (role === "admin") {
    role = "department_admin";
  }

  // Allow only the three official roles
  if (
    !["student", "department_admin", "super_admin"].includes(role)
  ) {
    return null;
  }

  return {
    ...userData,
    role,
  };
};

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

  const saveUser = (userData) => {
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
  };

  // ==================================
  // Login
  // ==================================

  const login = async (email, password) => {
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
  };

  // ==================================
  // Register
  // ==================================

  const register = async (userData) => {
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
  };

  // ==================================
  // Get Current User
  // ==================================

  const fetchCurrentUser = async () => {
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
  };

  // ==================================
  // Restore Session
  // ==================================

  useEffect(() => {
    const restoreSession = async () => {
      try {
        if (localStorage.getItem("token")) {
          await fetchCurrentUser();
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error(
          "Session restoration failed:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // ==================================
  // Logout
  // ==================================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // ==================================
  // Update User Locally
  // ==================================

  const updateUser = (updatedData) => {
    if (!user) return null;

    const newUser = normalizeUser({
      ...user,
      ...updatedData,
    });

    if (!newUser) {
      return null;
    }

    saveUser(newUser);

    return newUser;
  };

  // ==================================
  // Authentication State
  // ==================================

  const isAuthenticated =
    !!user && !!localStorage.getItem("token");

  return (
    <AuthContext.Provider
      value={{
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
      }}
    >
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
