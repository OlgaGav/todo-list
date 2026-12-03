import { useAuth } from "@/contexts/AuthContext.jsx";

function Header() {
  const { email, isAuthenticated, logout } = useAuth();

  return (
    <header className="top-header">
      <h3>Todo List</h3>
      {isAuthenticated && (
        <div className="header-auth">
          <span>{email}</span>
          <button onClick={logout}>Log off</button>
        </div>
      )}
    </header>
  );
}

export default Header;
