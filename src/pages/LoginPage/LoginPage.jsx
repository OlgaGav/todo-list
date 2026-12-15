import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./style.module.css";
import { EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH } from "@/utils/constants";
import { isValidEmail } from "@/utils/todoValidation";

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

    // check if email is too long
    if (!isValidEmail(email)) {
      setAuthError(
        `Please check the email value you added in the email field.`,
      );
      return;
    }

    // check if password is too long
    if (password.length > PASSWORD_MAX_LENGTH) {
      setAuthError(
        `Please check the password value. It should not be longer then ${PASSWORD_MAX_LENGTH} characters`,
      );
      return;
    }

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
            maxLength={EMAIL_MAX_LENGTH}
            onChange={(event) => setEmail(event.target.value)}
          ></input>
          <label htmlFor="password">password</label>
          <input
            id="password"
            value={password}
            type="password"
            required
            maxLength={PASSWORD_MAX_LENGTH}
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
