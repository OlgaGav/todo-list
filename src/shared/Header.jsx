import { useAuth } from "./../contexts/AuthContext";
import Navigation from "./Navigation";
import { Link } from "react-router";

function Header() {
  const { email, isAuthenticated } = useAuth();

  return (
    <header className="top-header">
      <Navigation />
      <h3>Todo List</h3>
      {isAuthenticated && (
        <div className="header-auth">
          <span>{email}</span>
          <Link to="/logout">Log off</Link>
        </div>
      )}
    </header>
  );
}

export default Header;
