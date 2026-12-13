import styles from "./style.module.css";

function AboutPage() {
  return (
    <div>
      <section className={styles.section}>
        <div className={styles.content}>
          <h2>About Todo List</h2>
          <p>
            Todo List is a single-page web app for tracking tasks. Sign in to
            create, edit, complete, search, sort, and page through your todos.
            Your profile page shows a summary of how many tasks you have, how
            many are active, and how many are completed.
          </p>

          <h3>Features</h3>
          <ul>
            <li>Add new todos and edit their titles in place.</li>
            <li>Mark todos as completed and filter the list by status.</li>
            <li>
              Search todos by text and sort them by title or creation date.
            </li>
            <li>Page through long lists with adjustable page sizes.</li>
            <li>View task statistics on your profile.</li>
            <li>
              Log in and out, with a redirect back to the page you asked for.
            </li>
          </ul>

          <h3>Technologies</h3>
          <ul>
            <li>
              React for the user interface, with hooks and reducers for state.
            </li>
            <li>
              React Router for page navigation and URL-based filters and pages.
            </li>
            <li>A REST API for loading, creating, and updating todos.</li>
            <li>Cookie-based sessions with a CSRF token on requests.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
