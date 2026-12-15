import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

// Create the context
const AuthContext = createContext();

// Variable to session storage
const STORAGE_KEY = "auth";

function loadAuth() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

// Custom hook with error checking
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }) {
  // State for authentication
  const saved = loadAuth();
  const [email, setEmail] = useState(saved.email || "");
  const [token, setToken] = useState(saved.token || "");

  // keep storage in sync with state
  useEffect(() => {
    if (token) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ email, token }));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, [email, token]);

  const login = async (userEmail, password) => {
    try {
      const options = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, password }),
        credentials: "include",
      };

      const res = await fetch("/api/users/logon", options);
      const data = await res.json();

      if (res.status === 200 && data.email && data.csrfToken) {
        // Success: Update state
        setEmail(data.email);
        setToken(data.csrfToken);
        return { success: true };
      } else {
        // Failure: Return error
        return {
          success: false,
          error: `Authentication failed: ${data?.message}`,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: `Network error during login: ${error.message}`,
      };
    }
  };

  const logout = async () => {
    if (!token) {
      setEmail("");
      setToken("");
      return {
        success: true,
      };
    }
    try {
      const options = {
        method: "POST",
        headers: { "X-CSRF-TOKEN": token },
        credentials: "include",
      };
      const res = await fetch("/api/users/logoff", options);
      if (!res.ok) {
        throw new Error(`Logoff failed ${res.status}`);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      // clear the loing information as user try to logout. So even the server return error, clean up login data
      setEmail("");
      setToken("");
    }
  };

  const clearAuth = useCallback(() => {
    setEmail("");
    setToken("");
  }, []);

  // Context value object
  const value = {
    email,
    token,
    isAuthenticated: !!token,
    login,
    logout,
    clearAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
