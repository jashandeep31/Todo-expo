import { Router, Request, Response } from "express";
import { Todo, CreateTodoBody, UpdateTodoBody } from "../types/todo";

const router = Router();

// In-memory store (replace with a database later)
let todos: Todo[] = [];
let nextId = 1;

// GET /todos - list all todos
router.get("/", (_req: Request, res: Response) => {
  res.json(todos);
});

// GET /todos/:id - get a single todo
router.get("/:id", (req: Request, res: Response) => {
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }
  res.json(todo);
});

// POST /todos - create a todo
router.post("/", (req: Request<{}, {}, CreateTodoBody>, res: Response) => {
  const { title } = req.body;
  if (!title || typeof title !== "string" || title.trim() === "") {
    res.status(400).json({ error: "Title is required" });
    return;
  }

  const todo: Todo = {
    id: nextId++,
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(todo);
  res.status(201).json(todo);
});

// PATCH /todos/:id - update a todo
router.patch("/:id", (req: Request<{ id: string }, {}, UpdateTodoBody>, res: Response) => {
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }

  const { title, completed } = req.body;
  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      res.status(400).json({ error: "Title must be a non-empty string" });
      return;
    }
    todo.title = title.trim();
  }
  if (completed !== undefined) {
    if (typeof completed !== "boolean") {
      res.status(400).json({ error: "Completed must be a boolean" });
      return;
    }
    todo.completed = completed;
  }

  res.json(todo);
});

// DELETE /todos/:id - delete a todo
router.delete("/:id", (req: Request, res: Response) => {
  const index = todos.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }
  todos.splice(index, 1);
  res.status(204).send();
});

export default router;
