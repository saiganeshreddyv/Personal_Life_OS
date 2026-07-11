const Database = require("better-sqlite3");
const path = require("path");
const { app } = require("electron");

// Database location
const dbPath = path.join(app.getPath("userData"), "lifeos.db");

// Open database
const db = new Database(dbPath);

// Better performance
db.pragma("journal_mode = WAL");

console.log("Database Path:", dbPath);


module.exports = db;
