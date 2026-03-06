const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./dropwatch.db", (err) => {
  if (err) console.error("Database error:", err);
  else console.log("✅ Database connected");
});

db.run(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    targetPrice REAL NOT NULL,
    email TEXT NOT NULL,
    currentPrice REAL,
    status TEXT DEFAULT 'tracking',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;
