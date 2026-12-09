import { NavLink } from "react-router";
import { useAuth } from "./../contexts/AuthContext";

function linkStyle({ isActive }) {
  return isActive
    ? { fontWeight: "bold", textDecoration: "underline", color: "green" }
    : undefined;
}

const navStyle = {
  listStyle: "none",
  display: "flex",
  gap: "1rem",
  padding: 0,
};

function Navigation() {
  const { isAuthenticated } = useAuth();

  return (
    <nav style={navStyle}>
      <NavLink to="/about" style={linkStyle}>
        About
      </NavLink>
      {isAuthenticated ? (
        <>
          <NavLink to="/todos" style={linkStyle}>
            Todos
          </NavLink>
          <NavLink to="/profile" style={linkStyle}>
            Profile
          </NavLink>
        </>
      ) : (
        <NavLink to="/login" style={linkStyle}>
          Login
        </NavLink>
      )}
    </nav>
  );
}

export default Navigation;
