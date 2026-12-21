import test from "node:test";
import assert from "node:assert/strict";
import {
  countCompleted,
  filterTodos,
  normalizeTodoList,
  normalizeTodoTitle,
  removeCompletedTodos,
} from "./todo-utils.js";

const todos = [
  { id: 1, title: "Write tests", completed: false },
  { id: 2, title: "Ship the feature", completed: true },
  { id: 3, title: "Review pull request", completed: false },
];

test("normalizes whitespace and enforces the title limit", () => {
  assert.equal(normalizeTodoTitle("  ship   the   feature "), "ship the feature");
  assert.equal(normalizeTodoTitle(""), "");
  assert.equal(normalizeTodoTitle("x".repeat(220)).length, 200);
});

test("filters by status and case-insensitive search", () => {
  assert.deepEqual(filterTodos(todos, "pending").map((todo) => todo.id), [1, 3]);
  assert.deepEqual(filterTodos(todos, "completed").map((todo) => todo.id), [2]);
  assert.deepEqual(filterTodos(todos, "all", "PULL").map((todo) => todo.id), [3]);
});

test("combines status and search filters", () => {
  assert.deepEqual(filterTodos(todos, "pending", "write").map((todo) => todo.id), [1]);
  assert.deepEqual(filterTodos(todos, "completed", "write"), []);
});

test("normalizes persisted demo data and discards malformed records", () => {
  const value = normalizeTodoList([
    { id: "a", title: "  valid task ", completed: false },
    { id: null, title: "bad id", completed: false },
    { id: "b", title: " ", completed: false },
    null,
  ]);
  assert.equal(value.length, 1);
  assert.equal(value[0].title, "valid task");
  assert.equal(value[0].created_at, new Date(0).toISOString());
});

test("counts completed tasks", () => {
  assert.equal(countCompleted(todos), 1);
  assert.equal(countCompleted([]), 0);
});


test("removes completed todos in one immutable operation", () => {
  const result = removeCompletedTodos(todos);
  assert.deepEqual(result.remaining.map((todo) => todo.id), [1, 3]);
  assert.equal(result.deletedCount, 1);
  assert.equal(todos.length, 3);
});
