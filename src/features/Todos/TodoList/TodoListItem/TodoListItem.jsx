import TextInputWithLabel from "@/shared/TextInputWithLabel";
import { useEditableTitle } from "@/hooks/useEditableTitle";
import { isValidTodoTitle } from "@/utils/todoValidation";
import styles from "./style.module.css";
import { TODO_TITLE_MAX_LENGTH } from "@/utils/constants";

function TodoListItem({ todo, onCompleteTodo, onUpdateTodo }) {
  const {
    isEditing,
    workingTitle,
    startEditing,
    cancelEdit,
    updateTitle,
    finishEdit,
  } = useEditableTitle(todo.title);

  function handleUpdate(event) {
    if (!isEditing) return;
    event.preventDefault();
    if (!isValidTodoTitle(workingTitle)) return;
    const finalTitle = finishEdit();
    onUpdateTodo({ ...todo, title: finalTitle });
  }

  function handleEdit(event) {
    updateTitle(event.target.value);
  }

  return (
    <li>
      <form onSubmit={handleUpdate} className={styles.item}>
        {isEditing ? (
          <>
            <TextInputWithLabel
              value={workingTitle}
              onChange={handleEdit}
              maxLength={TODO_TITLE_MAX_LENGTH}
            />
            <button type="button" onClick={cancelEdit}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdate}
              disabled={!isValidTodoTitle(workingTitle)}
            >
              Update
            </button>
          </>
        ) : (
          <>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                id={`checkbox${todo.id}`}
                checked={todo.isCompleted}
                onChange={() => onCompleteTodo(todo.id)}
                aria-label={`Mark "${todo.title}" as complete`}
              />
            </label>
            <span
              role="button"
              tabIndex={0}
              onClick={startEditing}
              className={styles.title}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  startEditing();
                }
              }}
            >
              {todo.title}
            </span>
          </>
        )}
      </form>
    </li>
  );
}

export default TodoListItem;
