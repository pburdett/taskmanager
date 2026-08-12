import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { resolveTagIds } from "../utils/tags.js";

export const tasksRouter = Router();

tasksRouter.use(requireAuth);

function serializeTask(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    tags: task.tags.map((t) => ({ id: t.tag.id, name: t.tag.name })),
  };
}

const taskInclude = { tags: { include: { tag: true } } };

// List tasks, optionally filtered by status and/or tag name.
tasksRouter.get("/", async (req, res) => {
  const { status, tag } = req.query;

  const where = {
    userId: req.userId,
    ...(status ? { status } : {}),
    ...(tag
      ? { tags: { some: { tag: { name: { equals: tag, mode: "insensitive" } } } } }
      : {}),
  };

  const tasks = await prisma.task.findMany({
    where,
    include: taskInclude,
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });

  res.json(tasks.map(serializeTask));
});

tasksRouter.post("/", async (req, res) => {
  const { title, description, status, priority, dueDate, tags } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  const tagIds = await resolveTagIds(req.userId, tags || []);

  const task = await prisma.task.create({
    data: {
      userId: req.userId,
      title: title.trim(),
      description: description || null,
      status: status || "todo",
      priority: priority || "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      tags: { create: tagIds.map((tagId) => ({ tagId })) },
    },
    include: taskInclude,
  });

  res.status(201).json(serializeTask(task));
});

tasksRouter.patch("/:id", async (req, res) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) {
    return res.status(404).json({ error: "Task not found" });
  }

  const { title, description, status, priority, dueDate, tags } = req.body;

  const data = {
    ...(title !== undefined ? { title: title.trim() } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(status !== undefined ? { status } : {}),
    ...(priority !== undefined ? { priority } : {}),
    ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
  };

  if (tags !== undefined) {
    const tagIds = await resolveTagIds(req.userId, tags);
    await prisma.taskTag.deleteMany({ where: { taskId: existing.id } });
    data.tags = { create: tagIds.map((tagId) => ({ tagId })) };
  }

  const task = await prisma.task.update({
    where: { id: existing.id },
    data,
    include: taskInclude,
  });

  res.json(serializeTask(task));
});

tasksRouter.delete("/:id", async (req, res) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) {
    return res.status(404).json({ error: "Task not found" });
  }

  await prisma.task.delete({ where: { id: existing.id } });
  res.status(204).end();
});
