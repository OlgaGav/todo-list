import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./style.module.css";

function Logoff() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOff, setIsLoggingOff] = useState(false);
  const [error, setError] = useState("");

  async function handleLogoff() {
    setIsLoggingOff(true);
    setError("");
    try {
      const result = await logout();

      if (result.success) {
        navigate("/login");
      } else {
        setError(result.error);
        setIsLoggingOff(false);
      }
    } catch (error) {
      setError("Something went wrong during logging off. Please try again.");
      console.error(error.message);
      setIsLoggingOff(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1>Log off</h1>
        <p className={styles.message}>Are you shure you want to log off?</p>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <button
          onClick={handleLogoff}
          disabled={isLoggingOff}
          className={styles.button}
        >
          {isLoggingOff ? "Logging of ..." : "Log off"}
        </button>
      </div>
    </div>
  );
}

export default Logoff;
