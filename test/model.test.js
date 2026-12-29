import assert from "node:assert/strict";
import test from "node:test";
import { countByStatus, filterItems, makeItem, readItems } from "../model.js";

const base = { title: "Northlight", kind: "Album", status: "Finished", creator: "Aster", year: "2024", rating: 5, notes: "Favorite" };

test("creates and reloads an item", () => {
  const item = makeItem(base, "one", "2026-01-01T00:00:00.000Z");
  assert.deepEqual(readItems(JSON.stringify([item])), [item]);
});

test("rejects invalid title, kind, and rating", () => {
  assert.throws(() => makeItem({ ...base, title: " " }, "one"), /Title/);
  assert.throws(() => makeItem({ ...base, kind: "Book" }, "one"), /type/);
  assert.throws(() => makeItem({ ...base, rating: 6 }, "one"), /Rating/);
});

test("filters across movies, games, and albums", () => {
  const items = [
    makeItem(base, "a", "2026-01-01"),
    makeItem({ ...base, title: "Orbit Run", kind: "Game", status: "In progress", creator: "Nova Studio" }, "b", "2026-01-02"),
    makeItem({ ...base, title: "Quiet Harbor", kind: "Movie", status: "Planned", creator: "Iris" }, "c", "2026-01-03")
  ];
  assert.deepEqual(filterItems(items, { kind: "Game" }).map((item) => item.id), ["b"]);
  assert.deepEqual(filterItems(items, { query: "iris" }).map((item) => item.id), ["c"]);
  assert.deepEqual(filterItems(items, { sort: "title" }).map((item) => item.id), ["a", "b", "c"]);
  assert.deepEqual(countByStatus(items), { total: 3, planned: 1, inProgress: 1, finished: 1 });
});
