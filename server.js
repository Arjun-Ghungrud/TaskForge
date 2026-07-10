// server.js
// Main backend server. Serves the frontend AND exposes the REST APIs.

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serve frontend files (login.html, dashboard.html, style.css, JS files)
app.use(express.static(path.join(__dirname, 'public')));

// ------------------------------------------------------------------
// LOGIN  (checks the "admin" table)
// ------------------------------------------------------------------
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  const user = db
    .prepare('SELECT * FROM admin WHERE username = ? AND password = ?')
    .get(username, password);

  if (user) {
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
});

// ------------------------------------------------------------------
// TASKS  (the "tasks" table)
// ------------------------------------------------------------------

// GET all tasks
app.get('/api/tasks', (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY id').all();
  res.json(tasks);
});

// ADD a new task
app.post('/api/tasks', (req, res) => {
  const { emp_name, title } = req.body;

  if (!emp_name || !title) {
    return res.status(400).json({ message: 'Employee name and title are required' });
  }

  const result = db
    .prepare('INSERT INTO tasks (emp_name, title, status) VALUES (?, ?, ?)')
    .run(emp_name, title, 'Not Completed');

  res.json({ id: result.lastInsertRowid, emp_name, title, status: 'Not Completed' });
});

// UPDATE task status (dropdown select box: Completed / Not Completed)
app.put('/api/tasks/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Completed', 'Not Completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run(status, id);
  res.json({ message: 'Status updated successfully' });
});

// DELETE a task
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  res.json({ message: 'Task deleted successfully' });
});

// ------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running -> http://localhost:${PORT}`);
});
