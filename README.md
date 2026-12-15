# Todo List application

## Description

- Todo List is a single-page web app for tracking tasks.
- Sign in to create, edit, complete, search, sort, and page through your todos.
- Your profile page shows a summary of how many tasks you have, how many are active, and how many are completed.

## Live Demo

[View the application](https://todo-list-xi-two-36.vercel.app/)

## Screenshots

### Desktop

![Todos page on desktop showing sorting, filtering, search and a list of active todos](./public/assets/TodosPage.png)

### Mobile

<p>
  <img src="./public/assets/TodosPage-mobile.png" alt="Todos page on a phone with stacked filters and a full-width Add Todo button" width="250">
  <img src="./public/assets/EditTodo-mobile.png" alt="Editing a todo on a phone, with Cancel and Update buttons below the input" width="250">
</p>

## Technologies Used

- **Frontend:** React 19, React Router 8, DOMPurify, CSS Modules
- **State Management:** useReducer, Context API
- **Build Tool:** Vite

## Features

- Add new todos and edit their titles in place.
- Mark todos as completed and filter the list by status.
- Search todos by text and sort them by title or creation date.
- Page through long lists.
- View task statistics on your profile.
- Log in and out, with a redirect back to the page you asked for.

## Installation & Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/olgagav/todo-list.git
   cd todo-list
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root and set the API address

   ```bash
   VITE_TARGET=<backend API URL>
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3001](http://localhost:3001) in your browser

## Available Scripts

In the project directory, you can run:

| Command           | Description                                                             |
| ----------------- | ----------------------------------------------------------------------- |
| `npm run dev`     | Starts the development server at http://localhost:3001 with hot reload. |
| `npm run build`   | Builds the app for production into the `dist` folder.                   |
| `npm run preview` | Serves the production build locally, to check it before deploying.      |
| `npm run lint`    | Runs ESLint to find code-quality issues.                                |

## Design Decisions

- **State management with `useReducer` and Context.** Todo state lives in a reducer with explicit actions (start / success / error), which keeps update logic in one place and easy to follow. Authentication state is shared through `AuthContext`, so any component can check whether the user is logged in.
- **Optimistic updates.** When you add, edit, or complete a todo, the change appears immediately. If the server request fails, the previous state is restored and an error message is shown.
- **Debounced search.** The search box waits 300 ms after the last keystroke before requesting results, to avoid sending a request on every key press.
- **Security.**
  - Protected routes (`RequireAuth`) redirect unauthenticated users to the login page and return them to the page they asked for after logging in.
  - Requests include a CSRF token and use cookie-based sessions.
  - User input is sanitized with DOMPurify and validated (no empty titles, maximum length limits) before it is sent to the server.
  - The session is kept in `sessionStorage`, so it ends when the browser tab is closed.
- **Styling with CSS Modules and CSS variables.** Each component has its own scoped stylesheet, so class names never clash. Colors and fonts are defined once as CSS variables in `App.css`. Reset CSS lives in index.css to ensure that all style will applied on the top.
- **Responsive and accessible UI.** Layout adapts at 1200px and 800px breakpoints for tablet and mobile. Keyboard users get visible focus outlines (`:focus-visible`), and the todo checkbox is custom-styled so completed todos are easy to tell apart.
- **Feature-based folder structure.** Code is grouped into `pages`, `features`, `shared` components, `hooks`, `contexts` and `utils`, with an `@/` import alias to avoid long relative paths.

## Future Inprovements

- **Undo completion:** allow un-checking a todo that was marked as done by mistake.
- **Clear filters button:** reset search, status filter and sorting in one click when any of them is applied.
- **Smarter data loading:** improve how todos are fetched from the server when search, non-default filters and pagination are combined.
- **Delete todos:** remove todos that are no longer needed.
- **Page size selector:** let users choose how many todos to show per page from the UI.
- **Automated tests:** add unit and component tests with Vitest and React Testing Library.
- **Dark mode:** follow the user's system color-scheme preference.

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.

## Contact Information

**Olga Gavrushenko**

- GitHub: [@OlgaGav](https://github.com/OlgaGav)
- LinkedIn: [in/olga-gavrushenko](https://www.linkedin.com/in/olga-gavrushenko/)
- Email: olga.gavrushenko@gmail.com

Feedback and suggestions are welcome — feel free to open an issue in this repository.
