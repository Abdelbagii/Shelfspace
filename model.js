export const KINDS = ["Movie", "Game", "Album"];
export const STATUSES = ["Planned", "In progress", "Finished"];
export const STORAGE_KEY = "shelfspace.items.v1";

export function makeItem(input, id, addedAt = new Date().toISOString()) {
  const title = String(input.title ?? "").trim();
  const creator = String(input.creator ?? "").trim();
  const notes = String(input.notes ?? "").trim();
  const year = String(input.year ?? "").trim();
  const rating = Number(input.rating ?? 0);

  if (!title || title.length > 100) throw new Error("Title must be 1–100 characters.");
  if (!KINDS.includes(input.kind)) throw new Error("Choose a valid type.");
  if (!STATUSES.includes(input.status)) throw new Error("Choose a valid status.");
  if (creator.length > 100) throw new Error("Creator must be 100 characters or fewer.");
  if (notes.length > 500) throw new Error("Notes must be 500 characters or fewer.");
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1800 || Number(year) > 2100)) {
    throw new Error("Year must be between 1800 and 2100.");
  }
  if (!Number.isInteger(rating) || rating < 0 || rating > 5) {
    throw new Error("Rating must be 0–5 stars.");
  }
  if (typeof id !== "string" || !id) throw new Error("Item ID is missing.");
  if (typeof addedAt !== "string" || Number.isNaN(Date.parse(addedAt))) {
    throw new Error("Item date is invalid.");
  }

  return { id, title, kind: input.kind, status: input.status, creator, year, rating, notes, addedAt };
}

export function readItems(raw) {
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("Saved collection is not a list.");
  return parsed.map((item) => makeItem(item, item.id, item.addedAt));
}

export function filterItems(items, filters = {}) {
  const query = String(filters.query ?? "").trim().toLocaleLowerCase();
  const matches = items.filter((item) =>
    (!filters.kind || filters.kind === "All" || item.kind === filters.kind) &&
    (!filters.status || filters.status === "All" || item.status === filters.status) &&
    (!query || `${item.title} ${item.creator} ${item.notes}`.toLocaleLowerCase().includes(query))
  );
  if (filters.sort === "title") matches.sort((a, b) => a.title.localeCompare(b.title));
  else if (filters.sort === "rating") matches.sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title));
  else matches.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  return matches;
}

export function countByStatus(items) {
  return {
    total: items.length,
    planned: items.filter((item) => item.status === "Planned").length,
    inProgress: items.filter((item) => item.status === "In progress").length,
    finished: items.filter((item) => item.status === "Finished").length
  };
}
