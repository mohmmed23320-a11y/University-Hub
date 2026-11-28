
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

export function AuthProvider({ children }) {
  // Restore User From Local Storage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Login
  const login = async (email, password) => {
    const data = await loginUser({
      email: email.toLowerCase().trim(),
      password,
    });

    const { token, user } = data;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    setUser(user);

    return user;
  };

  // Register
  const register = async (userData) => {
    const data = await registerUser(userData);

    const { token, user } = data;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    setUser(user);

    return user;
  };

  // Get Current User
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

      localStorage.setItem("user", JSON.stringify(currentUser));
      setUser(currentUser);

      return currentUser;
    } catch (error) {
      logout();
      throw error;
    }
  };

  // Restore Session When App Starts
  useEffect(() => {
    const restoreSession = async () => {
      try {
        if (localStorage.getItem("token")) {
          await fetchCurrentUser();
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Update User Locally
  const updateUser = (updatedData) => {
    if (!user) return;

    const newUser = {
      ...user,
      ...updatedData,
    };

    localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser);
  };

  // Authentication Status
  const isAuthenticated =
    !!user && !!localStorage.getItem("token");

  return (
    <AuthContext.Provider
      value={{
        user,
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

// Custom Hook
export function useAuth() {
  return useContext(AuthContext);
}
