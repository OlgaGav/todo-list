import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./style.module.css";

function ProfilePage() {
  const { token, email, clearAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [todoStats, setTodoStats] = useState(null);

  useEffect(() => {
    async function fetchTodoStats() {
      if (!token) return;

      try {
        setLoading(true);
        setError("");

        const options = {
          method: "GET",
          headers: { "X-CSRF-TOKEN": token },
          credentials: "include",
        };

        const response = await fetch("/api/tasks?page=1&limit=99", options);

        if (response.status === 401) {
          clearAuth();
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch todos");
        }

        const todos = await response.json();

        // Calculate statistics
        const total = todos.pagination.total;
        console.log(todos.tasks)
        const completed = todos.tasks.filter((todo) => todo.isCompleted).length;
        const active = total - completed;
        const completionPercent = total
          ? Math.round((completed / total) * 100)
          : 0;

        setTodoStats({ total, completed, active, completionPercent });
      } catch (err) {
        setError(`Error loading statistics: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchTodoStats();
  }, [token, clearAuth]);

  return (
    <section>
      <h1>Profile page</h1>
      {error && <p role="alert">{error}</p>}
      <div className={styles.grid}>
        <section className={styles.card}>
          <h2>Account</h2>
          <p>Email: {email}</p>
        </section>

        {loading ? (
          <p>loading ...</p>
        ) : todoStats ? (
          <div className={styles.card}>
            <h2>Todos:</h2>
            <p>Total todos: {todoStats.total}</p>
            <p>Active todos: {todoStats.active}</p>
            <p>Completed todos: {todoStats.completed}</p>
            <p>Completion: {todoStats.completionPercent}%</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default ProfilePage;
