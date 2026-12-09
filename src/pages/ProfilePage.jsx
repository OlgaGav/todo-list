import { useState, useEffect } from "react";
import { useAuth } from "./../contexts/AuthContext";

function ProfilePage() {
  const { token } = useAuth();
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

        const response = await fetch("/api/tasks", options);

        if (response.status === 401) {
          throw new Error("Unauthorized");
        }

        if (!response.ok) {
          throw new Error("Failed to fetch todos");
        }

        const todos = await response.json();

        // Calculate statistics
        const total = todos.tasks.length;
        const completed = todos.tasks.filter((todo) => todo.isCompleted).length;
        const active = total - completed;

        setTodoStats({ total, completed, active });
      } catch (err) {
        setError(`Error loading statistics: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchTodoStats();
  }, [token]);

  return (
    <div>
      <h1>Profile page</h1>
      {error && <p role='alert'>{ error }</p>}
      {loading ? (
        <p>loading ...</p>
      ) : todoStats? (
        <>
          <h2>Todos:</h2>
          <p>Total todos: {todoStats.total}</p>
          <p>Active todos: {todoStats.active}</p>
          <p>Compelted todos: {todoStats.completed}</p>
        </>
      ): null}
    </div>
  );
}

export default ProfilePage;
