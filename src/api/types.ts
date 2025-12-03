// src/api/types.ts

export type Todo = {
  id: number;
  title: string;
  done: boolean;
};

export type CreateTodoDTO = Omit<Todo, "id">;
export type UpdateTodoDTO = Partial<CreateTodoDTO>;
