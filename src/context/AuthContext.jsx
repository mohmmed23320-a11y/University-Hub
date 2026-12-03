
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
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Save user data in one place
  const saveUser = (userData) => {
    if (!userData) return;

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // Login
  const login = async (email, password) => {
    const data = await loginUser({
      email: email.toLowerCase().trim(),
      password,
    });

    const { token, user: userData } = data;

    localStorage.setItem("token", token);
    saveUser(userData);

    return userData;
  };

  // Register
  const register = async (userData) => {
    const data = await registerUser(userData);

    const { token, user: registeredUser } = data;

    localStorage.setItem("token", token);
    saveUser(registeredUser);

    return registeredUser;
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

      saveUser(currentUser);

      return currentUser;
    } catch (error) {
      logout();
      throw error;
    }
  };

  // Restore Session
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

    saveUser(newUser);
  };

  const isAuthenticated =
    !!user && !!localStorage.getItem("token");

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || "student",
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

export function useAuth() {
  return useContext(AuthContext);
}
