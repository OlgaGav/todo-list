import { useEffect, useReducer } from "react";
import TodoList from "../features/Todos/TodoList/TodoList.jsx";
import TodoForm from "../features/Todos/TodoForm.jsx";
import { isValidTodoTitle } from "@/utils/todoValidation";
import SortBy from "@/shared/SortBy.jsx";
import useDebounce from "@/utils/useDebounce.js";
import FilterInput from "@/shared/FilterInput.jsx";
import {
  TODO_ACTIONS,
  initialTodoState,
  todoReducer,
} from "@/reducers/todoReducer";
import { useAuth } from "@/contexts/AuthContext.jsx";

function TodosPage() {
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
  } = state;
  const { token } = useAuth();
  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  useEffect(() => {
    async function fetchTodos() {
      dispatch({ type: TODO_ACTIONS.FETCH_START });

      try {
        const paramsObject = {
          sortBy,
          sortDirection,
          limit: 100,
        };
        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }
        const params = new URLSearchParams(paramsObject);
        const options = {
          headers: { "X-CSRF-TOKEN": token },
          credentials: "include",
        };
        const response = await fetch(`/api/tasks?${params}`, options);

        if (response.status === 401) {
          throw new Error("unauthorized");
        }
        if (!response.ok) {
          throw new Error(`Could not load todos (${response.status})`);
        }
        const data = await response.json();

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: { todos: data.tasks },
        });
      } catch (error) {
        const isFilterError =
          !!debouncedFilterTerm ||
          sortBy !== "createdAt" ||
          sortDirection !== "desc";
        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            isFilterError,
            message: isFilterError
              ? `Error filtering/sorting todos: ${error.message}`
              : `Error fetching todos: ${error.message}`,
          },
        });
      }
    }
    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm]);

  async function addTodo(title) {
    if (!isValidTodoTitle(title)) return;
    const newTodo = { id: Date.now(), title, isCompleted: false };
    dispatch({ type: TODO_ACTIONS.ADD_TODO_START, payload: newTodo });
    // setTodoList((previous) => [newTodo, ...previous]);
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
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy: newSortBy,
        sortDirection,
      },
    });
  }

  function handleSortDirectionChange(newSortDirection) {
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy,
        sortDirection: newSortDirection,
      },
    });
  }

  return (
    <div>
      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={handleClearError}>Clear Error</button>
        </div>
      )}
      {filterError && (
        <div>
          <p>{filterError}</p>
          <button type="button" onClick={handleResetFilters}>
            Reset Filters
          </button>
          <button type="button" onClick={handleClearFilterError}>
            Clear Filter Error
          </button>
        </div>
      )}
      {isTodoListLoading && <p>Loading todos…</p>}

      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={handleSortByChange}
        onSortDirectionChange={handleSortDirectionChange}
      />
      <FilterInput
        filterTerm={filterTerm}
        onFilterChange={handleFilterChange}
      />
      <TodoForm onAddTodo={addTodo} />
      <TodoList
        todoList={todoList}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        dataVersion={dataVersion}
      />
    </div>
  );
}

export default TodosPage;
