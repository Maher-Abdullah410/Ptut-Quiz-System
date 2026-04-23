const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbFilePath = process.env.DB_FILE || path.join(__dirname, "../../data/quiz.sqlite");

const db = new sqlite3.Database(dbFilePath, (error) => {
  if (error) {
    // Fail fast if we cannot access database file.
    console.error("Failed to connect to SQLite database:", error.message);
    process.exit(1);
  }
});

db.run("PRAGMA foreign_keys = ON");

module.exports = db;
