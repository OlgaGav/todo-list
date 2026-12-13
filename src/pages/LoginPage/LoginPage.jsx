import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./style.module.css";

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  const from = location.state?.from?.pathname || "/todos";

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Handle login form submission
  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoggingOn(true);
    setAuthError("");
    try {
      const result = await login(email, password);
      if (!result.success) {
        setAuthError(result.error || "Login failed. Please try again.");
        setIsLoggingOn(false);
      }
      // on success - the useEffect handles redirects
    } catch (error) {
      setAuthError("Something went wrong while logging in. Please try again.");
      console.error(error.message);
      setIsLoggingOn(false);
    }
  }

  return (
    <div className={styles.page}>
      
      <div className={styles.card}>
        <h1>Login Page</h1>
        <form onSubmit={handleSubmit} className={styles.loginForm}>
          {authError && <p className={styles.errorMessage}>{authError}</p>}
          <label htmlFor="email">email</label>
          <input
            id="email"
            value={email}
            required
            onChange={(event) => setEmail(event.target.value)}
          ></input>
          <label htmlFor="password">password</label>
          <input
            id="password"
            value={password}
            type="password"
            required
            onChange={(event) => setPassword(event.target.value)}
          ></input>
          <button type="submit" disabled={isLoggingOn}>
            {isLoggingOn ? "Logging in..." : "Log On"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
