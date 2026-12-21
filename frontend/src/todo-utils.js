export function normalizeTodoTitle(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ").slice(0, 200);
}

export function normalizeTodoList(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((todo) =>
      todo &&
      typeof todo === "object" &&
      (typeof todo.id === "string" || typeof todo.id === "number") &&
      typeof todo.title === "string" &&
      typeof todo.completed === "boolean"
    )
    .map((todo) => ({
      ...todo,
      title: normalizeTodoTitle(todo.title),
      created_at: typeof todo.created_at === "string" ? todo.created_at : new Date(0).toISOString(),
    }))
    .filter((todo) => todo.title.length > 0);
}

export function filterTodos(todos, filter = "all", search = "") {
  const normalizedSearch = String(search).trim().toLowerCase();
  return todos.filter((todo) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "completed" ? todo.completed : !todo.completed);
    const matchesSearch = String(todo.title ?? "").toLowerCase().includes(normalizedSearch);
    return matchesFilter && matchesSearch;
  });
}

export function countCompleted(todos) {
  return todos.filter((todo) => todo.completed).length;
}


export function removeCompletedTodos(todos) {
  const remaining = todos.filter((todo) => !todo.completed);
  return { remaining, deletedCount: todos.length - remaining.length };
}
