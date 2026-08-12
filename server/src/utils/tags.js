import { prisma } from "../db.js";

// Given a list of tag names, find existing tags (case-insensitive) or create
// new ones scoped to the user. Returns an array of tag ids.
export async function resolveTagIds(userId, tagNames = []) {
  const cleanNames = [...new Set(tagNames.map((n) => n.trim()).filter(Boolean))];
  if (cleanNames.length === 0) return [];

  const existing = await prisma.tag.findMany({
    where: {
      userId,
      name: { in: cleanNames, mode: "insensitive" },
    },
  });

  const existingByLowerName = new Map(existing.map((t) => [t.name.toLowerCase(), t]));
  const toCreate = cleanNames.filter((n) => !existingByLowerName.has(n.toLowerCase()));

  const created = await Promise.all(
    toCreate.map((name) =>
      prisma.tag.create({ data: { userId, name } }).catch(async () => {
        // Handles a race where the tag was created concurrently.
        return prisma.tag.findFirst({ where: { userId, name: { equals: name, mode: "insensitive" } } });
      })
    )
  );

  return [...existing, ...created].filter(Boolean).map((t) => t.id);
}
