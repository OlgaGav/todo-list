import { useEffect, useReducer } from "react";
import TodoList from "../../features/Todos/TodoList/TodoList.jsx";
import TodoForm from "../../features/Todos/TodoForm.jsx";
import { isValidTodoTitle } from "@/utils/todoValidation";
import SortBy from "@/shared/SortBy.jsx";
import SortDirection from "@/shared/SortDirection.jsx";
import useDebounce from "@/utils/useDebounce.js";
import FilterInput from "@/shared/FilterInput.jsx";
import {
  TODO_ACTIONS,
  initialTodoState,
  todoReducer,
} from "@/reducers/todoReducer";
import { useAuth } from "@/contexts/AuthContext.jsx";
import { useSearchParams } from "react-router";
import StatusFilter from "../../shared/StatusFilter.jsx";
import styles from "./style.module.css";
import { DEFAULT_PAGE_LIMIT } from "@/utils/constants";
import { sanitizeText } from "@/utils/sanitize";

function TodosPage() {
  const { token, clearAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, dispatch] = useReducer(todoReducer, initialTodoState);
  const {
    todoList,
    error,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    filterError,
    dataVersion,
    pagination,
  } = state;
  const { hasNext, hasPrev, pages } = pagination;
  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  // Get status filter from URL, default to 'all'
  const statusFilter = searchParams.get("status") || "all";
  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);
  const limitParam = parseInt(
    searchParams.get("limit") ?? String(DEFAULT_PAGE_LIMIT),
    10,
  );
  const page = Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1;
  const limit =
    Number.isFinite(limitParam) && limitParam > 0
      ? limitParam
      : DEFAULT_PAGE_LIMIT;

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTodos() {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortDirection,
      });
      if (debouncedFilterTerm) {
        params.set("find", debouncedFilterTerm);
      }
      if (statusFilter != "all") {
        params.set("status", statusFilter);
      }

      dispatch({ type: TODO_ACTIONS.FETCH_START });

      try {
        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: "GET",
          headers: { "X-CSRF-TOKEN": token },
          credentials: "include",
          signal: controller.signal,
        });

        if (response.status === 401) {
          clearAuth();
          return;
        }
        if (!response.ok) {
          throw new Error(`Could not load todos (${response.status})`);
        }
        const data = await response.json();
        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: { todos: data.tasks, pagination: data.pagination },
        });
      } catch (err) {
        if (err.name === "AbortError") return;

        const isFilterError =
          !!debouncedFilterTerm ||
          sortBy !== "createdAt" ||
          sortDirection !== "desc";

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            isFilterError,
            message: isFilterError
              ? `Error filtering/sorting todos: ${err.message}`
              : `Error fetching todos: ${err.message}`,
          },
        });
      }
    }

    if (token) {
      fetchTodos();
    }

    return () => controller.abort();
  }, [
    token,
    page,
    limit,
    sortBy,
    sortDirection,
    debouncedFilterTerm,
    statusFilter,
    clearAuth,
  ]);

  async function addTodo(rawTitle) {
    const title = sanitizeText(rawTitle);
    if (!isValidTodoTitle(title)) return;
    const newTodo = { id: Date.now(), title, isCompleted: false };
    dispatch({ type: TODO_ACTIONS.ADD_TODO_START, payload: newTodo });
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token },
        credentials: "include",
        body: JSON.stringify({ title, isCompleted: false }),
      });
      if (!response.ok) {
        throw new Error(`Could not add todo (${response.status})`);
      }
      const savedTodo = await response.json();
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        payload: {
          tempId: newTodo.id,
          savedTodo,
        },
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          tempId: newTodo.id,
          message: error.message,
        },
      });
    }
  }

  async function updateTodo(editedTodo) {
    const title = sanitizeText(editedTodo.title);
    if (!isValidTodoTitle(title)) return;
    editedTodo = { ...editedTodo, title };
    const originalTodo = todoList.find((todo) => todo.id === editedTodo.id);
    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      payload: {
        todo: editedTodo,
      },
    });

    try {
      await saveTodo(editedTodo);
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          originalTodo,
          message: error.message,
        },
      });
    }
  }

  async function saveTodo(todo) {
    const response = await fetch(`/api/tasks/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token },
      credentials: "include",
      body: JSON.stringify({
        title: todo.title,
        isCompleted: todo.isCompleted,
      }),
    });
    if (!response.ok) {
      throw new Error(`Could not save todo ${response.status}`);
    }
  }

  async function completeTodo(id) {
    const originalTodo = todoList.find((todo) => todo.id === id);
    const todo = { ...originalTodo, isCompleted: true };
    dispatch({ type: TODO_ACTIONS.COMPLETE_TODO_START, payload: { todo } });
    try {
      await saveTodo(todo);
      dispatch({ type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: { originalTodo, message: error.message },
      });
    }
  }
  const handleFilterChange = (newTerm) => {
    resetPage();
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: {
        filterTerm: newTerm,
      },
    });
  };

  function handleClearError() {
    dispatch({
      type: TODO_ACTIONS.CLEAR_ERROR,
    });
  }

  function handleResetFilters() {
    dispatch({
      type: TODO_ACTIONS.RESET_FILTERS,
    });
  }

  function handleClearFilterError() {
    dispatch({ type: TODO_ACTIONS.CLEAR_FILTER_ERROR });
  }
  function handleSortByChange(newSortBy) {
    resetPage();
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy: newSortBy,
        sortDirection,
      },
    });
  }

  function handleSortDirectionChange(newSortDirection) {
    resetPage();
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy,
        sortDirection: newSortDirection,
      },
    });
  }

  function resetPage() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  }

  const handlePageChange = (nextPage) => {
    const safePage = Math.max(1, nextPage);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("page", String(safePage));
    nextParams.set("limit", String(limit));
    setSearchParams(nextParams);
  };

  return (
    <div>
      {error && (
        <div className={styles.errorSection}>
          <p className={styles.errorMessage}>{error}</p>
          <button className={styles.errorBtn} onClick={handleClearError}>
            Clear Error
          </button>
        </div>
      )}
      {filterError && (
        <div className={styles.errorSection}>
          <p className={styles.errorMessage}>{filterError}</p>
          <div className={styles.ErrorButtonsSection}>
            <button
              className={styles.errorBtn}
              type="button"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
            <button
              className={styles.errorBtn}
              type="button"
              onClick={handleClearFilterError}
            >
              Clear Filter Error
            </button>
          </div>
        </div>
      )}
      {isTodoListLoading && <p>Loading todos…</p>}
      <div className={styles.topBar}>
        <SortBy sortBy={sortBy} onSortByChange={handleSortByChange} />
        <SortDirection
          sortDirection={sortDirection}
          onSortDirectionChange={handleSortDirectionChange}
        />
        <StatusFilter />
        <FilterInput
          filterTerm={filterTerm}
          onFilterChange={handleFilterChange}
        />
      </div>
      <div className={styles.addTodo}>
        <TodoForm onAddTodo={addTodo} />
      </div>
      <div className={styles.todoList}>
        <TodoList
          todoList={todoList}
          onCompleteTodo={completeTodo}
          onUpdateTodo={updateTodo}
          dataVersion={dataVersion}
          statusFilter={statusFilter}
        />
      </div>

      {/* Pagination section */}
      <div className={styles.pageNavigation}>
        <button
          type="button"
          className={styles.buttonNavigation}
          onClick={() => handlePageChange(page - 1)}
          disabled={isTodoListLoading || !hasPrev}
        >
          Previous
        </button>
        <span>
          Page {page} of {pages}{" "}
        </span>
        <button
          type="button"
          className={styles.buttonNavigation}
          onClick={() => handlePageChange(page + 1)}
          disabled={isTodoListLoading || !hasNext}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default TodosPage;
