// dashboard.js - handles task table rendering and interactions

// Basic guard: redirect to login if not logged in (demo-level check only)
if (sessionStorage.getItem('isLoggedIn') !== 'true') {
  window.location.href = 'login.html';
}

const taskTableBody = document.getElementById('taskTableBody');
const addTaskForm = document.getElementById('addTaskForm');
const logoutBtn = document.getElementById('logoutBtn');

// ---------- Load all tasks ----------
async function loadTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();

  taskTableBody.innerHTML = '';

  tasks.forEach((task) => {
    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${task.id}</td>
      <td>${task.emp_name}</td>
      <td>${task.title}</td>
      <td>
        <select data-id="${task.id}" class="statusSelect">
          <option value="Not Completed" ${task.status === 'Not Completed' ? 'selected' : ''}>Not Completed</option>
          <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
        </select>
      </td>
      <td><button class="delete-btn" data-id="${task.id}">Delete</button></td>
    `;

    taskTableBody.appendChild(row);
  });

  attachRowEvents();
}

// ---------- Attach events to select boxes and delete buttons ----------
function attachRowEvents() {
  document.querySelectorAll('.statusSelect').forEach((select) => {
    select.addEventListener('change', async (e) => {
      const id = e.target.getAttribute('data-id');
      const status = e.target.value;

      await fetch(`/api/tasks/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    });
  });

  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      const id = e.target.getAttribute('data-id');
      if (confirm('Delete this task?')) {
        await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        loadTasks();
      }
    });
  });
}

// ---------- Add new task ----------
addTaskForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const emp_name = document.getElementById('empName').value.trim();
  const title = document.getElementById('taskTitle').value.trim();

  if (!emp_name || !title) return;

  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emp_name, title })
  });

  document.getElementById('empName').value = '';
  document.getElementById('taskTitle').value = '';

  loadTasks();
});

// ---------- Logout ----------
logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('isLoggedIn');
  window.location.href = 'login.html';
});

// ---------- Initial load ----------
loadTasks();
