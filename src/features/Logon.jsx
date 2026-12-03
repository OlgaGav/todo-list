import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext.jsx";

function Logon() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoggingOn(true);
    setAuthError("");
    const result = await login(email, password);
    setIsLoggingOn(false);
    setAuthError(result.success ? "" : result.error);
  };

  return (
    <div>
      <h1>Login Page</h1>

      <form onSubmit={handleSubmit} className="login-form">
        {authError && <p className="error-message">{authError}</p>}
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
        <button disabled={isLoggingOn}>
          {isLoggingOn ? "Logging in..." : "Log On"}
        </button>
      </form>
    </div>
  );
}

export default Logon;
