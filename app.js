import { STORAGE_KEY, countByStatus, filterItems, makeItem, readItems } from "./model.js";

const $ = (selector) => document.querySelector(selector);
const form = $("#item-form");
const grid = $("#items");
const empty = $("#empty");
const message = $("#message");
let items = [];
let editingId = null;

function notify(text, isError = false) {
  message.textContent = text;
  message.className = `message ${isError ? "message-error" : "message-success"}`;
  message.hidden = false;
}

try {
  items = readItems(localStorage.getItem(STORAGE_KEY));
} catch {
  notify("Saved collection could not be read. New items will replace the unreadable data.", true);
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    notify("Your browser could not save the collection. Check available storage.", true);
    return false;
  }
}

function makeCard(item) {
  const card = document.createElement("article");
  card.className = "item-card";
  card.dataset.id = item.id;
  card.innerHTML = `
    <div class="item-cover"><span class="cover-type"></span><span class="cover-symbol"></span><span class="cover-number"></span></div>
    <div class="item-body"><div class="item-meta"><span class="item-kind"></span><span class="item-status"></span></div>
    <h3 class="item-title"></h3><p class="item-creator"></p><p class="item-notes"></p>
    <div class="item-bottom"><span class="item-rating"></span><div class="item-actions"><button type="button" data-action="edit">Edit</button><button type="button" data-action="delete">Delete</button></div></div></div>`;
  const cover = card.querySelector(".item-cover");
  cover.classList.add(`cover-${item.kind.toLowerCase()}`);
  card.querySelector(".cover-type").textContent = item.kind.toUpperCase();
  card.querySelector(".cover-symbol").textContent = { Movie: "✦", Game: "◈", Album: "♫" }[item.kind];
  card.querySelector(".cover-number").textContent = item.year || "••••";
  card.querySelector(".item-kind").textContent = item.kind;
  card.querySelector(".item-status").textContent = item.status;
  card.querySelector(".item-title").textContent = item.title;
  card.querySelector(".item-creator").textContent = item.creator || "Creator unknown";
  card.querySelector(".item-notes").textContent = item.notes;
  card.querySelector(".item-rating").textContent = item.rating ? "★".repeat(item.rating) + "☆".repeat(5 - item.rating) : "Not rated yet";
  card.querySelector('[data-action="edit"]').setAttribute("aria-label", `Edit ${item.title}`);
  card.querySelector('[data-action="delete"]').setAttribute("aria-label", `Delete ${item.title}`);
  return card;
}

function render() {
  const stats = countByStatus(items);
  $("#stat-total").textContent = stats.total;
  $("#stat-planned").textContent = stats.planned;
  $("#stat-progress").textContent = stats.inProgress;
  $("#stat-finished").textContent = stats.finished;
  const visible = filterItems(items, {
    query: $("#search").value,
    kind: $("#kind-filter").value,
    status: $("#status-filter").value,
    sort: $("#sort").value
  });
  $("#result-count").textContent = `(${visible.length})`;
  grid.replaceChildren(...visible.map(makeCard));
  empty.hidden = visible.length > 0;
  empty.querySelector("h3").textContent = items.length ? "No matches found" : "Your shelf starts here";
  empty.querySelector("p").textContent = items.length ? "Try a different search or filter." : "Add your first movie, game, or album using the form.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  try {
    const previous = items.find((item) => item.id === editingId);
    const item = makeItem(data, previous?.id || crypto.randomUUID(), previous?.addedAt);
    const updated = previous ? items.map((existing) => existing.id === previous.id ? item : existing) : [...items, item];
    const original = items;
    items = updated;
    if (!save()) { items = original; return; }
    notify(previous ? "Item updated." : "Added to your shelf.");
    resetEditor();
    render();
  } catch (error) {
    notify(error.message, true);
  }
});

function resetEditor() {
  editingId = null;
  form.reset();
  $("#editor-title").textContent = "Add something new";
  $("#save-button").firstChild.textContent = "Add to shelf ";
  $("#cancel-button").hidden = true;
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = items.find((entry) => entry.id === button.closest(".item-card").dataset.id);
  if (!item) return;
  if (button.dataset.action === "edit") {
    editingId = item.id;
    for (const field of ["title", "kind", "status", "creator", "year", "rating", "notes"]) {
      form.elements[field].value = item[field];
    }
    $("#editor-title").textContent = "Edit your pick";
    $("#save-button").firstChild.textContent = "Save changes ";
    $("#cancel-button").hidden = false;
    $("#add-item").scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.title.focus({ preventScroll: true });
  } else if (confirm(`Delete “${item.title}” from your shelf?`)) {
    const original = items;
    items = items.filter((entry) => entry.id !== item.id);
    if (!save()) { items = original; return; }
    if (editingId === item.id) resetEditor();
    notify("Item deleted.");
    render();
  }
});

$("#cancel-button").addEventListener("click", resetEditor);
for (const selector of ["#search", "#kind-filter", "#status-filter", "#sort"]) {
  $(selector).addEventListener("input", render);
}

$("#export-button").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "shelfspace-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("#import-file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 2_000_000) throw new Error("Backup file is too large.");
    const imported = readItems(await file.text());
    const merged = new Map(items.map((item) => [item.id, item]));
    for (const item of imported) merged.set(item.id, item);
    const original = items;
    items = [...merged.values()];
    if (!save()) { items = original; return; }
    notify(`Imported ${imported.length} items. Matching IDs were updated.`);
    render();
  } catch (error) {
    notify(`Import failed: ${error.message}`, true);
  } finally {
    event.target.value = "";
  }
});

render();
