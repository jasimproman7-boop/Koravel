
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>KOVAREL LIFEHUB</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <aside class="sidebar">
    <div class="brand">KOVAREL<span>.</span></div>
    <p class="side-label">WORKSPACE</p>
    <nav>
      <button class="nav-btn active" data-page="dashboard">⌂ Dashboard</button>
      <button class="nav-btn" data-page="tasks">✓ Tasks</button>
      <button class="nav-btn" data-page="notes">▤ Notes</button>
      <button class="nav-btn" data-page="goals">◎ Goals</button>
      <button class="nav-btn" data-page="calendar">▦ Calendar</button>
    </nav>
    <div class="sidebar-bottom">
      <div class="avatar">K</div>
      <div><strong>LIFEHUB</strong><small>Personal workspace</small></div>
    </div>
  </aside>

  <main class="main">
    <header class="topbar">
      <div>
        <p class="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1 id="page-title">Dashboard</h1>
      </div>
      <div class="top-right">
        <span id="today"></span>
        <span class="status">● All changes saved</span>
      </div>
    </header>

    <section id="dashboard" class="page active">
      <div class="welcome">
        <div>
          <p class="eyebrow">WELCOME TO LIFEHUB</p>
          <h2>Make today count.</h2>
          <p>Organize your work. Focus on what matters.</p>
        </div>
        <div class="welcome-icon">✦</div>
      </div>

      <div class="stats">
        <article class="stat"><span>Total tasks</span><strong id="total-stat">0</strong><small>All your tasks</small></article>
        <article class="stat"><span>Completed</span><strong id="done-stat">0</strong><small>Tasks finished</small></article>
        <article class="stat"><span>Notes</span><strong id="notes-stat">0</strong><small>Saved notes</small></article>
        <article class="stat"><span>Goals</span><strong id="goals-stat">0</strong><small>Your ambitions</small></article>
      </div>

      <div class="dashboard-grid">
        <article class="panel">
          <div class="panel-heading"><h3>Recent tasks</h3><button class="text-btn" data-goto="tasks">View all →</button></div>
          <div id="recent-tasks" class="items"></div>
        </article>
        <article class="panel">
          <div class="panel-heading"><h3>Quick note</h3></div>
          <input id="quick-title" placeholder="Note title">
          <textarea id="quick-content" placeholder="Write something important..."></textarea>
          <button class="primary" id="quick-save">Save note +</button>
        </article>
      </div>
    </section>

    <section id="tasks" class="page">
      <div class="panel">
        <div class="panel-heading"><h3>Manage your tasks</h3><span class="muted">Stay organized</span></div>
        <form id="task-form" class="add-form">
          <input id="task-input" placeholder="What needs to be done?" required maxlength="120">
          <select id="task-priority">
            <option value="Normal">Normal</option>
            <option value="High">High priority</option>
            <option value="Low">Low priority</option>
          </select>
          <button class="primary">Add task +</button>
        </form>
        <div id="task-list" class="items"></div>
      </div>
    </section>

    <section id="notes" class="page">
      <div class="panel">
        <div class="panel-heading"><h3>Your notes</h3><span class="muted">Ideas worth keeping</span></div>
        <form id="note-form">
          <input id="note-title" placeholder="Note title" required maxlength="100">
          <textarea id="note-content" placeholder="Write your note..." required></textarea>
          <button class="primary">Save note +</button>
        </form>
        <div id="note-list" class="note-grid"></div>
      </div>
    </section>

    <section id="goals" class="page">
      <div class="panel">
        <div class="panel-heading"><h3>Your goals</h3><span class="muted">Small steps, big progress</span></div>
        <form id="goal-form" class="add-form">
          <input id="goal-input" placeholder="Enter a goal..." required maxlength="120">
          <button class="primary">Add goal +</button>
        </form>
        <div id="goal-list" class="items"></div>
      </div>
    </section>

    <section id="calendar" class="page">
      <div class="panel">
        <div class="panel-heading"><h3>Calendar</h3><span class="muted">Your monthly overview</span></div>
        <div class="calendar-head">
          <button id="prev-month" class="secondary">←</button>
          <h2 id="month-label"></h2>
          <button id="next-month" class="secondary">→</button>
        </div>
        <div class="calendar-grid" id="calendar-grid"></div>
      </div>
    </section>

    <footer>© <span id="year"></span> KOVAREL · LIFEHUB 1.0</footer>
  </main>
</body>
</html>
