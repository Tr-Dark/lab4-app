// src/api/client.ts
import { API_BASE } from "./config";
import type { Todo, CreateTodoDTO, UpdateTodoDTO } from "./types";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${body || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async listTodos(): Promise<Todo[]> {
    const res = await fetch(`${API_BASE}/todos?_sort=id&_order=desc`);
    return handle<Todo[]>(res);
  },
  async getTodo(id: number): Promise<Todo> {
    const res = await fetch(`${API_BASE}/todos/${id}`);
    return handle<Todo>(res);
  },
  async createTodo(data: CreateTodoDTO): Promise<Todo> {
    const res = await fetch(`${API_BASE}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return handle<Todo>(res);
  },
  async updateTodo(id: number, data: UpdateTodoDTO): Promise<Todo> {
    const res = await fetch(`${API_BASE}/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return handle<Todo>(res);
  },
  async deleteTodo(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/todos/${id}`, { method: "DELETE" });
    await handle<unknown>(res);
  }
};
