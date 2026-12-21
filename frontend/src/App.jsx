import { useEffect, useMemo, useState } from "react";
import { countCompleted, filterTodos, normalizeTodoList, normalizeTodoTitle } from "./todo-utils.js";
import "./App.css";

const API_URL = "/api/todos/";
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
const DEMO_STORAGE_KEY = "todo-app-demo-items";

function readDemoTodos() {
  try {
    const items = JSON.parse(window.localStorage.getItem(DEMO_STORAGE_KEY) || "[]");
    return normalizeTodoList(items);
  } catch {
    return [];
  }
}

function writeDemoTodos(items) {
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
  return items;
}

async function listTodos() {
  return DEMO_MODE ? readDemoTodos() : request(API_URL);
}

async function createTodo(title) {
  if (!DEMO_MODE) return request(API_URL, {
    method: "POST",
    body: JSON.stringify({ title, completed: false }),
  });
  const todo = { id: crypto.randomUUID(), title, completed: false, created_at: new Date().toISOString() };
  writeDemoTodos([todo, ...readDemoTodos()]);
  return todo;
}

async function updateTodo(id, changes) {
  if (!DEMO_MODE) return request(`${API_URL}${id}/`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
  const updated = readDemoTodos().map((todo) => todo.id === id ? { ...todo, ...changes } : todo);
  writeDemoTodos(updated);
  return updated.find((todo) => todo.id === id);
}

async function clearCompletedTodos() {
  if (!DEMO_MODE) return request(`${API_URL}clear-completed/`, { method: "POST" });
  const current = readDemoTodos();
  const remaining = current.filter((todo) => !todo.completed);
  writeDemoTodos(remaining);
  return { deleted: current.length - remaining.length };
}

async function removeTodo(id) {
  if (!DEMO_MODE) return request(`${API_URL}${id}/`, { method: "DELETE" });
  writeDemoTodos(readDemoTodos().filter((todo) => todo.id !== id));
  return null;
}

async function request(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    let detail = "Something went wrong. Please try again.";
    try {
      const body = await response.json();
      detail = body.title?.[0] || body.detail || detail;
    } catch {
      // Some successful responses, such as DELETE, have no JSON body.
    }
    throw new Error(detail);
  }
  return response.status === 204 ? null : response.json();
}

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clearingCompleted, setClearingCompleted] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  async function fetchTodos() {
    try {
      setError("");
      const data = await listTodos();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  async function addTodo(event) {
    event.preventDefault();
    const normalizedTitle = normalizeTodoTitle(title);
    if (!normalizedTitle) return;
    setSaving(true);
    setError("");
    try {
      const todo = await createTodo(normalizedTitle);
      setTodos((current) => [todo, ...current]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTodo(todo) {
    setError("");
    try {
      const updated = await updateTodo(todo.id, { completed: !todo.completed });
      setTodos((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTodo(id) {
    setError("");
    try {
      await removeTodo(id);
      setTodos((current) => current.filter((todo) => todo.id !== id));
      if (editingId === id) cancelEditing();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditing(todo) {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingTitle("");
  }

  async function saveTodo(event, id) {
    event.preventDefault();
    const normalizedTitle = normalizeTodoTitle(editingTitle);
    if (!normalizedTitle) return;
    setError("");
    try {
      const updated = await updateTodo(id, { title: normalizedTitle });
      setTodos((current) => current.map((todo) => todo.id === updated.id ? updated : todo));
      cancelEditing();
    } catch (err) {
      setError(err.message);
    }
  }

  const completedCount = countCompleted(todos);
  const visibleTodos = useMemo(() => filterTodos(todos, filter, search), [todos, filter, search]);

  async function clearCompleted() {
    if (clearingCompleted || completedCount === 0) return;
    setClearingCompleted(true);
    setError("");
    try {
      await clearCompletedTodos();
      setTodos((current) => current.filter((todo) => !todo.completed));
      if (editingId && todos.find((todo) => todo.id === editingId)?.completed) cancelEditing();
    } catch (err) {
      setError(err.message);
    } finally {
      setClearingCompleted(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="todo-card" aria-labelledby="page-title">
        <header className="app-header">
          <div className="brand-mark" aria-hidden="true">✓</div>
          <div>
            <p className="eyebrow">A little more focus, every day</p>
            <h1 id="page-title">My Todo List</h1>
          <p className="subtitle">Plan your day, one task at a time.</p>
          {DEMO_MODE && <p className="demo-note">Browser demo · tasks stay on this device</p>}
          </div>
        </header>

        <form className="add-form" onSubmit={addTodo}>
          <label className="sr-only" htmlFor="new-todo">New task</label>
          <input id="new-todo" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to get done?" maxLength={200} />
          <button className="primary-button" type="submit" disabled={saving || !title.trim()}>{saving ? "Adding…" : "Add task"}</button>
        </form>

        {error && <div className="error-banner" role="alert">{error}<button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}

        <div className="overview">
          <div><span className="overview-number">{todos.length}</span><span className="overview-label">Total tasks</span></div>
          <div><span className="overview-number">{todos.length - completedCount}</span><span className="overview-label">To do</span></div>
          <div><span className="overview-number">{completedCount}</span><span className="overview-label">Completed</span></div>
        </div>

        <div className="list-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
            {["all", "pending", "completed"].map((value) => <button key={value} role="tab" aria-selected={filter === value} className={filter === value ? "filter-tab active" : "filter-tab"} onClick={() => setFilter(value)} type="button">{value[0].toUpperCase() + value.slice(1)}</button>)}
          </div>
          <label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">Search tasks</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks" /></label>
        </div>

        <div className="todo-list" aria-live="polite">
          {loading ? <div className="empty-state"><span className="loader" />Loading your tasks…</div> : visibleTodos.length === 0 ? (
            <div className="empty-state"><span className="empty-icon">✦</span><strong>{todos.length === 0 ? "Your list is clear" : "No tasks found"}</strong><span>{todos.length === 0 ? "Add a task above and make today count." : "Try another filter or search."}</span></div>
          ) : visibleTodos.map((todo) => (
            <article className={todo.completed ? "todo-row is-complete" : "todo-row"} key={todo.id}>
              {editingId === todo.id ? (
                <form className="edit-form" onSubmit={(event) => saveTodo(event, todo.id)}>
                  <input autoFocus value={editingTitle} onChange={(event) => setEditingTitle(event.target.value)} aria-label="Edit task title" maxLength={200} />
                  <button className="icon-button save-button" type="submit" aria-label="Save task">✓</button>
                  <button className="icon-button" type="button" onClick={cancelEditing} aria-label="Cancel editing">×</button>
                </form>
              ) : (
                <>
                  <button className="check-button" type="button" onClick={() => toggleTodo(todo)} aria-label={todo.completed ? "Mark as pending" : "Mark as completed"}>{todo.completed ? "✓" : ""}</button>
                  <div className="task-content"><span className="task-title">{todo.title}</span><time dateTime={todo.created_at}>{new Date(todo.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time></div>
                  <div className="row-actions"><button className="icon-button" type="button" onClick={() => startEditing(todo)} aria-label={`Edit ${todo.title}`}>✎</button><button className="icon-button delete-button" type="button" onClick={() => deleteTodo(todo.id)} aria-label={`Delete ${todo.title}`}>×</button></div>
                </>
              )}
            </article>
          ))}
        </div>

        <footer className="list-footer"><span>{todos.length - completedCount} {todos.length - completedCount === 1 ? "task" : "tasks"} remaining</span>{completedCount > 0 && <button className="text-button" type="button" onClick={clearCompleted} disabled={clearingCompleted}>{clearingCompleted ? "Clearing…" : "Clear completed"}</button>}</footer>
      </section>
      <p className="credit">Built with React, Django REST Framework &amp; SQLite</p>
    </main>
  );
}

export default App;
