import { useAuth } from "./../contexts/AuthContext";
import Navigation from "./Navigation";
import { Link } from "react-router";

function Header() {
  const { email, isAuthenticated } = useAuth();

  return (
    <header className="top-header">
      <h3>Todo List</h3>
      <Navigation />
      {isAuthenticated && (
        <div className="header-auth">
          <span>{email}</span>
          <Link to="/logoff">Log off</Link>
        </div>
      )}
    </header>
  );
}

export default Header;
