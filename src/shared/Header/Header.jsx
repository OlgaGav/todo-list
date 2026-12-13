import { Link } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import Navigation from "../Navigation/Navigation";
import styles from './style.module.css';

function Header() {
  const { email, isAuthenticated } = useAuth();

  return (
    <header className={styles.topHeader}>
      <h1>Todo List</h1>
      <Navigation />
      {isAuthenticated && (
        <div className={styles.headerAuth}>
          <span>{email}</span>
          <Link to="/logoff">Log off</Link>
        </div>
      )}
    </header>
  );
}

export default Header;
