// db.js
// Sets up the SQLite database, creates tables, and seeds initial data.

const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.sqlite'));

// ---------- CREATE TABLES ----------

db.exec(`
  CREATE TABLE IF NOT EXISTS admin (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    emp_name TEXT NOT NULL,
    title    TEXT NOT NULL,
    status   TEXT NOT NULL DEFAULT 'Not Completed'
  );
`);

// ---------- SEED ADMIN LOGIN ----------
// Default login -> username: admin | password: admin123

const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admin').get().count;
if (adminCount === 0) {
  db.prepare('INSERT INTO admin (username, password) VALUES (?, ?)').run('admin', 'admin123');
  console.log('Seeded default admin -> username: admin | password: admin123');
}

// ---------- SEED SAMPLE TASKS ----------

const taskCount = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;
if (taskCount === 0) {
  const insert = db.prepare('INSERT INTO tasks (emp_name, title, status) VALUES (?, ?, ?)');
  insert.run('John Doe', 'Prepare monthly sales report', 'Not Completed');
  insert.run('Jane Smith', 'Update company website content', 'Completed');
  insert.run('Michael Lee', 'Fix login page bug', 'Not Completed');
  console.log('Seeded sample tasks');
}

module.exports = db;
