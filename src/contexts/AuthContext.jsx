import { createContext, useContext, useState } from "react";

// Create the context
const AuthContext = createContext();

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
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");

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

  // Context value object
  const value = {
    email,
    token,
    isAuthenticated: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
