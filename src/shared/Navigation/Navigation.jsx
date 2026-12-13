import { NavLink } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./style.module.css";

function linkClass({ isActive }) {
  return isActive ? `${styles.navItem} ${styles.active}` : styles.navItem;
}

function Navigation() {
  const { isAuthenticated } = useAuth();

  return (
    <nav className={styles.navStyle}>
      <NavLink to="/about" className={linkClass}>
        About
      </NavLink>
      {isAuthenticated ? (
        <>
          <NavLink to="/todos" className={linkClass}>
            Todos
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            Profile
          </NavLink>
        </>
      ) : (
        <NavLink to="/login" className={linkClass}>
          Login
        </NavLink>
      )}
    </nav>
  );
}

export default Navigation;
