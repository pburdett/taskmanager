import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const tagsRouter = Router();

tagsRouter.use(requireAuth);

// List all tags for the current user, with task counts.
tagsRouter.get("/", async (req, res) => {
  const tags = await prisma.tag.findMany({
    where: { userId: req.userId },
    orderBy: { name: "asc" },
    include: { _count: { select: { tasks: true } } },
  });

  res.json(
    tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      taskCount: tag._count.tasks,
    }))
  );
});

// Rename a tag.
tagsRouter.patch("/:id", async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Tag name is required" });
  }

  const tag = await prisma.tag.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!tag) {
    return res.status(404).json({ error: "Tag not found" });
  }

  const updated = await prisma.tag.update({
    where: { id: tag.id },
    data: { name: name.trim() },
  });
  res.json(updated);
});

// Delete a tag (removes it from any tasks it's attached to).
tagsRouter.delete("/:id", async (req, res) => {
  const tag = await prisma.tag.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!tag) {
    return res.status(404).json({ error: "Tag not found" });
  }

  await prisma.tag.delete({ where: { id: tag.id } });
  res.status(204).end();
});
