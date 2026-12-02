import { useAuth } from "@/contexts/AuthContext.jsx";
import { useState } from "react";

function Header() {
  const { email, isAuthenticated, logout } = useAuth();
  const [logoffError, setLogoffError] = useState("");

  const handleLogoff = async () => {
    const result = await logout();
    setLogoffError(result.success ? "" : result.error);
  };

  return (
    <header className='top-header'>
      <h3>Todo List</h3>
      {isAuthenticated && (
        <div className='header-auth'>
          <span>{email}</span>
          <button onClick={handleLogoff}>Log off</button>
        </div>
      )}
      {logoffError && <p className="error">{logoffError}</p>}
    </header>
  );
}

export default Header;
