
const $ = id => document.getElementById(id);
const STORAGE = {
  tasks: "lifehub_tasks",
  notes: "lifehub_notes",
  goals: "lifehub_goals",
  theme: "lifehub_theme",
  notified: "lifehub_notified"
};

function read(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `lh-${Date.now()}-${Math.random().toString(36).slice(2)}`;

function normalizeItems(items, type) {
  if (!Array.isArray(items)) return [];
  return items.filter(item => item && typeof item === "object").map(item => {
    const base = {
      ...item,
      id: String(item.id || makeId())
    };

    if (type === "tasks") {
      return {
        ...base,
        title: String(item.title || "Untitled task"),
        priority: ["High", "Normal", "Low"].includes(item.priority)
          ? item.priority : "Normal",
        done: Boolean(item.done),
        dueDate: item.dueDate || "",
        description: item.description || "",
        createdAt: item.createdAt || new Date().toISOString()
      };
    }

    if (type === "notes") {
      return {
        ...base,
        title: String(item.title || "Untitled note"),
        content: String(item.content || ""),
        date: item.date || new Date().toLocaleDateString(),
        updatedAt: item.updatedAt || new Date().toISOString()
      };
    }

    return {
      ...base,
      title: String(item.title || "Untitled goal"),
      done: Boolean(item.done),
      progress: Math.max(0, Math.min(100, Number(item.progress ?? (item.done ? 100 : 0)))),
      target: Math.max(1, Number(item.target || 100))
    };
  });
}

let tasks = normalizeItems(read(STORAGE.tasks), "tasks");
let notes = normalizeItems(read(STORAGE.notes), "notes");
let goals = normalizeItems(read(STORAGE.goals), "goals");

let calendarDate = new Date();
let selectedDate = dateKey(new Date());
let editing = null;
let toastTimer;

function dateKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#039;"
  })[char]);
}

function save() {
  localStorage.setItem(STORAGE.tasks, JSON.stringify(tasks));
  localStorage.setItem(STORAGE.notes, JSON.stringify(notes));
  localStorage.setItem(STORAGE.goals, JSON.stringify(goals));
  renderAll();
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function isOverdue(task) {
  return Boolean(task.dueDate && !task.done && task.dueDate < dateKey(new Date()));
}

function formatDate(value) {
  if (!value) return "No deadline";
  const date = new Date(value + "T00:00:00");
  return date.toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric"
  });
}

// Navigation
const pageNames = {
  dashboard: "Dashboard",
  tasks: "Tasks",
  notes: "Notes",
  goals: "Goals",
  calendar: "Calendar",
  analytics: "Analytics",
  settings: "Settings"
};

function showPage(page) {
  if (!pageNames[page]) page = "dashboard";

  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  $("page-title").textContent = pageNames[page];
  if (page === "calendar") drawCalendar();
  if (page === "analytics") renderAnalytics();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.goto));
});

// Theme
function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  localStorage.setItem(STORAGE.theme, theme);
  $("theme-button").textContent = theme === "light" ? "☾" : "☼";
}

function toggleTheme() {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
}

applyTheme(localStorage.getItem(STORAGE.theme) || "dark");
$("theme-button").addEventListener("click", toggleTheme);
$("settings-theme").addEventListener("click", toggleTheme);

$("footer-year").textContent = new Date().getFullYear();

// Tasks
$("task-form").addEventListener("submit", event => {
  event.preventDefault();

  const title = $("task-title").value.trim();
  if (!title) return;

  tasks.unshift({
    id: makeId(),
    title,
    priority: $("task-priority").value,
    dueDate: $("task-due").value,
    description: $("task-description").value.trim(),
    done: false,
    createdAt: new Date().toISOString()
  });

  $("task-form").reset();
  $("task-priority").value = "Normal";
  save();
  showToast("Task added successfully!");
});

function renderTasks() {
  const query = $("task-search").value.trim().toLowerCase();
  const filter = $("task-filter").value;
  const sort = $("task-sort").value;

  let list = tasks.filter(task => {
    const matches = `${task.title} ${task.description}`.toLowerCase().includes(query);
    const status =
      filter === "active" ? !task.done :
      filter === "done" ? task.done :
      filter === "overdue" ? isOverdue(task) : true;
    return matches && status;
  });

  const priorityRank = { High: 0, Normal: 1, Low: 2 };

  list.sort((a, b) => {
    if (sort === "deadline") {
      return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
    }
    if (sort === "priority") return priorityRank[a.priority] - priorityRank[b.priority];
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  $("task-list").innerHTML = list.length ? list.map(task => `
    <div class="item ${task.done ? "done" : ""}">
      <input class="item-check" type="checkbox" data-task-check="${escapeHTML(task.id)}"
        ${task.done ? "checked" : ""} aria-label="Complete task">
      <div class="item-main">
        <strong>${escapeHTML(task.title)}</strong>
        <small>${escapeHTML(task.description || "No description")} · ${task.dueDate ? "Due " + escapeHTML(formatDate(task.dueDate)) : "No deadline"}</small>
        ${isOverdue(task) ? '<small style="color:var(--danger)">Overdue</small>' : ""}
      </div>
      <span class="priority ${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
      <div class="item-actions">
        <button class="small-btn" data-edit-task="${escapeHTML(task.id)}" aria-label="Edit task">✎</button>
        <button class="small-btn delete" data-delete-task="${escapeHTML(task.id)}" aria-label="Delete task">×</button>
      </div>
    </div>
  `).join("") : '<div class="empty-state">No matching tasks. Add one above!</div>';
}

["task-search", "task-filter", "task-sort"].forEach(id => {
  $(id).addEventListener("input", renderTasks);
  $(id).addEventListener("change", renderTasks);
});

// Notes
function addNote(title, content) {
  notes.unshift({
    id: makeId(),
    title,
    content,
    date: new Date().toLocaleDateString(),
    updatedAt: new Date().toISOString()
  });
  save();
}

$("note-form").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("note-title").value.trim();
  const content = $("note-content").value.trim();
  if (!title || !content) return;

  addNote(title, content);
  $("note-form").reset();
  showToast("Note saved!");
});

$("quick-note-form").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("quick-note-title").value.trim();
  const content = $("quick-note-content").value.trim();
  if (!title || !content) return;

  addNote(title, content);
  $("quick-note-form").reset();
  showToast("Quick note saved!");
});

function renderNotes() {
  const query = $("note-search").value.trim().toLowerCase();
  const list = notes.filter(note =>
    `${note.title} ${note.content}`.toLowerCase().includes(query)
  );

  $("note-list").innerHTML = list.length ? list.map(note => `
    <article class="note-card">
      <h4>${escapeHTML(note.title)}</h4>
      <p>${escapeHTML(note.content)}</p>
      <small>Updated ${escapeHTML(note.date || "")}</small>
      <div class="card-actions">
        <button class="small-btn" data-edit-note="${escapeHTML(note.id)}">Edit</button>
        <button class="small-btn delete" data-delete-note="${escapeHTML(note.id)}">Delete</button>
      </div>
    </article>
  `).join("") : '<div class="empty-state">No notes found.</div>';
}

$("note-search").addEventListener("input", renderNotes);

// Goals
$("goal-form").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("goal-title").value.trim();
  const target = Math.max(1, Number($("goal-target").value) || 100);
  if (!title) return;

  goals.unshift({
    id: makeId(), title, target, progress: 0, done: false
  });

  $("goal-form").reset();
  $("goal-target").value = 100;
  save();
  showToast("Goal created!");
});

function renderGoals() {
  $("goal-list").innerHTML = goals.length ? goals.map(goal => `
    <article class="goal-card">
      <h4>${escapeHTML(goal.title)}</h4>
      <small>${goal.done ? "Completed" : "Keep moving forward"}</small>
      <div class="progress-track"><div class="progress-fill" style="width:${goal.progress}%"></div></div>
      <strong>${goal.progress}%</strong>
      <div class="goal-controls">
        <input type="range" min="0" max="100" value="${goal.progress}"
          data-goal-progress="${escapeHTML(goal.id)}" aria-label="Goal progress">
        <button class="small-btn" data-edit-goal="${escapeHTML(goal.id)}">Edit</button>
        <button class="small-btn delete" data-delete-goal="${escapeHTML(goal.id)}">×</button>
      </div>
    </article>
  `).join("") : '<div class="empty-state">No goals yet. Create your first goal!</div>';
}

// Edit dialog
function openEditor(type, item) {
  editing = { type, id: item.id };
  $("edit-heading").textContent = `Edit ${type.slice(0, -1)}`;
  $("edit-title").value = item.title || "";
  $("edit-body").value = type === "notes" ? item.content || "" : item.description || "";
  $("edit-body").style.display = type === "goals" ? "none" : "block";
  $("edit-extra").innerHTML = "";

  if (type === "tasks") {
    $("edit-extra").innerHTML = `
      <label class="muted">Priority</label>
      <select id="edit-priority">
        <option ${item.priority === "Normal" ? "selected" : ""}>Normal</option>
        <option ${item.priority === "High" ? "selected" : ""}>High</option>
        <option ${item.priority === "Low" ? "selected" : ""}>Low</option>
      </select>
      <label class="muted">Deadline</label>
      <input id="edit-deadline" type="date" value="${escapeHTML(item.dueDate || "")}">
    `;
  }

  if (type === "goals") {
    $("edit-extra").innerHTML = `
      <label class="muted">Progress (%)</label>
      <input id="edit-goal-progress" type="number" min="0" max="100" value="${item.progress}">
      <label class="muted">Target</label>
      <input id="edit-goal-target" type="number" min="1" value="${item.target}">
    `;
  }

  $("edit-dialog").showModal();
}

$("edit-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!editing) return;

  const { type, id } = editing;
  const list = type === "tasks" ? tasks : type === "notes" ? notes : goals;
  const item = list.find(entry => entry.id === id);
  if (!item) return;

  const title = $("edit-title").value.trim();
  if (!title) return;
  item.title = title;

  if (type === "tasks") {
    item.description = $("edit-body").value.trim();
    item.priority = $("edit-priority").value;
    item.dueDate = $("edit-deadline").value;
  } else if (type === "notes") {
    item.content = $("edit-body").value;
    item.date = new Date().toLocaleDateString();
    item.updatedAt = new Date().toISOString();
  } else {
    item.progress = Math.max(0, Math.min(100, Number($("edit-goal-progress").value) || 0));
    item.target = Math.max(1, Number($("edit-goal-target").value) || 1);
    item.done = item.progress >= 100;
  }

  $("edit-dialog").close();
  editing = null;
  save();
  showToast("Changes saved!");
});

// Global actions
document.addEventListener("change", event => {
  const taskId = event.target.dataset.taskCheck;
  const goalId = event.target.dataset.goalProgress;

  if (taskId) {
    const task = tasks.find(item => item.id === taskId);
    if (task) task.done = event.target.checked;
    save();
  }

  if (goalId) {
    const goal = goals.find(item => item.id === goalId);
    if (goal) {
      goal.progress = Number(event.target.value);
      goal.done = goal.progress >= 100;
    }
    save();
  }
});

document.addEventListener("click", event => {
  const el = event.target.closest("button");
  if (!el) return;

  const taskEdit = el.dataset.editTask;
  const noteEdit = el.dataset.editNote;
  const goalEdit = el.dataset.editGoal;

  if (taskEdit) {
    const item = tasks.find(x => x.id === taskEdit);
    if (item) openEditor("tasks", item);
  }
  if (noteEdit) {
    const item = notes.find(x => x.id === noteEdit);
    if (item) openEditor("notes", item);
  }
  if (goalEdit) {
    const item = goals.find(x => x.id === goalEdit);
    if (item) openEditor("goals", item);
  }

  if (el.dataset.deleteTask) {
    if (confirm("Delete this task?")) {
      tasks = tasks.filter(x => x.id !== el.dataset.deleteTask);
      save();
      showToast("Task deleted.");
    }
  }
  if (el.dataset.deleteNote) {
    if (confirm("Delete this note?")) {
      notes = notes.filter(x => x.id !== el.dataset.deleteNote);
      save();
      showToast("Note deleted.");
    }
  }
  if (el.dataset.deleteGoal) {
    if (confirm("Delete this goal?")) {
      goals = goals.filter(x => x.id !== el.dataset.deleteGoal);
      save();
      showToast("Goal deleted.");
    }
  }
});

// Dashboard and analytics
function renderDashboard() {
  const completed = tasks.filter(t => t.done).length;
  const rate = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  $("stat-total").textContent = tasks.length;
  $("stat-done").textContent = completed;
  $("stat-notes").textContent = notes.length;
  $("stat-goals").textContent = goals.filter(g => !g.done).length;

  $("dashboard-progress").style.width = rate + "%";
  $("dashboard-progress-label").textContent = `${rate}% of tasks completed`;

  const recent = tasks.slice(0, 5);
  $("dashboard-tasks").innerHTML = recent.length ? recent.map(task => `
    <div class="item ${task.done ? "done" : ""}">
      <input class="item-check" type="checkbox" data-task-check="${escapeHTML(task.id)}" ${task.done ? "checked" : ""}>
      <div class="item-main">
        <strong>${escapeHTML(task.title)}</strong>
        <small>${task.dueDate ? "Due " + escapeHTML(formatDate(task.dueDate)) : "No deadline"}</small>
      </div>
    </div>
  `).join("") : '<div class="empty-state">Your latest tasks will appear here.</div>';
}

function renderAnalytics() {
  const completed = tasks.filter(t => t.done).length;
  const pending = tasks.length - completed;
  const overdue = tasks.filter(isOverdue).length;
  const rate = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  $("analytics-rate").textContent = rate + "%";
  $("analytics-pending").textContent = pending;
  $("analytics-overdue").textContent = overdue;
  $("analytics-goals").textContent = goals.filter(g => g.done).length;
  $("bar-done-label").textContent = completed;
  $("bar-pending-label").textContent = pending;
  $("bar-done").style.width = rate + "%";
  $("bar-pending").style.width = (100 - rate) + "%";

  const counts = ["High", "Normal", "Low"].map(priority => ({
    priority,
    count: tasks.filter(t => t.priority === priority).length
  }));

  $("priority-breakdown").innerHTML = counts.map(item => `
    <div class="breakdown-row">
      <span>${item.priority} priority</span><strong>${item.count}</strong>
    </div>
  `).join("");
}

// Calendar
function drawCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const offset = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  $("calendar-title").textContent = calendarDate.toLocaleDateString(undefined, {
    month: "long", year: "numeric"
  });

  const headings = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let html = headings.map(day =>
    `<div class="calendar-cell day-name">${day}</div>`
  ).join("");

  for (let i = 0; i < offset; i++) html += '<div class="calendar-cell empty"></div>';

  for (let day = 1; day <= days; day++) {
    const key = dateKey(new Date(year, month, day));
    const hasTask = tasks.some(t => t.dueDate === key);
    const today = key === dateKey(new Date());

    html += `<button class="calendar-cell ${today ? "today" : ""} ${hasTask ? "has-task" : ""}"
      data-calendar-date="${key}">${day}</button>`;
  }

  $("calendar-grid").innerHTML = html;
  renderCalendarDetails();
}

function renderCalendarDetails() {
  const dayTasks = tasks.filter(t => t.dueDate === selectedDate);
  $("calendar-details").innerHTML = `
    <strong>${escapeHTML(formatDate(selectedDate))}</strong>
    ${dayTasks.length ? dayTasks.map(t => `
      <div class="item ${t.done ? "done" : ""}">
        <div class="item-main"><strong>${escapeHTML(t.title)}</strong>
          <small>${t.done ? "Completed" : "Pending"}</small></div>
      </div>`).join("") : '<p class="muted">No tasks scheduled for this day.</p>'}
  `;
}

$("calendar-prev").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  drawCalendar();
});
$("calendar-next").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  drawCalendar();
});

$("calendar-grid").addEventListener("click", event => {
  const button = event.target.closest("[data-calendar-date]");
  if (!button) return;
  selectedDate = button.dataset.calendarDate;
  renderCalendarDetails();
});

// Global search
function runGlobalSearch() {
  const query = $("global-search").value.trim().toLowerCase();
  const output = $("search-results");

  if (!query) {
    output.classList.add("hidden");
    output.innerHTML = "";
    return;
  }

  const results = [
    ...tasks.filter(x => `${x.title} ${x.description}`.toLowerCase().includes(query))
      .map(x => ({ type: "Task", title: x.title, page: "tasks" })),
    ...notes.filter(x => `${x.title} ${x.content}`.toLowerCase().includes(query))
      .map(x => ({ type: "Note", title: x.title, page: "notes" })),
    ...goals.filter(x => x.title.toLowerCase().includes(query))
      .map(x => ({ type: "Goal", title: x.title, page: "goals" }))
  ];

  output.classList.remove("hidden");
  output.innerHTML = `<strong>Search results (${results.length})</strong>` +
    (results.length ? results.map((item, index) => `
      <div class="search-result">
        <span>${escapeHTML(item.type)} · ${escapeHTML(item.title)}</span>
        <button data-search-open="${item.page}">Open</button>
      </div>
    `).join("") : '<p class="muted">No matches found.</p>');

  output.querySelectorAll("[data-search-open]").forEach(button => {
    button.addEventListener("click", () => {
      showPage(button.dataset.searchOpen);
      output.classList.add("hidden");
    });
  });
}

$("global-search").addEventListener("input", runGlobalSearch);
$("global-search").addEventListener("keydown", event => {
  if (event.key === "Escape") {
    $("global-search").value = "";
    runGlobalSearch();
  }
});

document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    $("global-search").focus();
  }
});

// Reminders
function checkReminders() {
  const today = dateKey(new Date());
  const upcoming = tasks.filter(t => !t.done && t.dueDate && t.dueDate <= today);
  const notified = read(STORAGE.notified, []);

  const fresh = upcoming.filter(t => !notified.includes(t.id));

  if (fresh.length) {
    showToast(`${fresh.length} task deadline reminder${fresh.length > 1 ? "s" : ""}.`);

    if ("Notification" in window && Notification.permission === "granted") {
      fresh.slice(0, 3).forEach(task => {
        new Notification("LIFEHUB reminder", {
          body: `${task.title} — ${task.dueDate === today ? "Due today" : "Overdue"}`
        });
      });
    }

    localStorage.setItem(STORAGE.notified, JSON.stringify([
      ...notified, ...fresh.map(t => t.id)
    ]));
  }
}

$("notification-button").addEventListener("click", () => {
  const due = tasks.filter(t => !t.done && t.dueDate && t.dueDate <= dateKey(new Date()));
  showToast(due.length ? `${due.length} task(s) due or overdue.` : "You're all caught up!");
});

$("enable-notifications").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    $("notification-status").textContent = "This browser does not support notifications.";
    return;
  }

  const permission = await Notification.requestPermission();
  $("notification-status").textContent = permission === "granted"
    ? "Notifications enabled. LIFEHUB must remain open to check reminders."
    : "Notifications were not enabled. In-app reminders still work.";
});

// Backup and restore
$("export-data").addEventListener("click", () => {
  const backup = {
    app: "KOVAREL LIFEHUB",
    version: "Ultimate",
    exportedAt: new Date().toISOString(),
    tasks, notes, goals
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lifehub-backup-${dateKey(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Backup exported!");
});

$("import-trigger").addEventListener("click", () => $("import-file").click());

$("import-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.tasks) ||
        !Array.isArray(data.notes) || !Array.isArray(data.goals)) {
      throw new Error("Invalid backup");
    }

    if (!confirm("Import this backup? It will replace the current workspace data.")) return;

    tasks = normalizeItems(data.tasks, "tasks");
    notes = normalizeItems(data.notes, "notes");
    goals = normalizeItems(data.goals, "goals");
    localStorage.removeItem(STORAGE.notified);
    save();
    showToast("Backup imported!");
  } catch {
    alert("That file does not appear to be a valid LIFEHUB backup.");
  } finally {
    event.target.value = "";
  }
});

// Reset
$("reset-data").addEventListener("click", () => {
  if (!confirm("This will permanently delete all LIFEHUB tasks, notes and goals in this browser. Have you exported a backup?")) return;
  if (!confirm("Are you absolutely sure? This cannot be undone.")) return;

  tasks = [];
  notes = [];
  goals = [];
  localStorage.removeItem(STORAGE.notified);
  save();
  showToast("Workspace reset.");
});

// Initial setup
function renderAll() {
  renderTasks();
  renderNotes();
  renderGoals();
  renderDashboard();
  renderAnalytics();
  drawCalendar();
}

renderAll();
checkReminders();
setInterval(checkReminders, 60000);
