const db = require("./database");

function createTables() {

    // ===============================
    // Reminders
    // ===============================

    db.prepare(`
CREATE TABLE IF NOT EXISTS reminders (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    title TEXT,

    category TEXT,

    target_count INTEGER DEFAULT 0,

    unit TEXT DEFAULT '',

    reminder_type TEXT,

    interval_minutes INTEGER,

    reminder_time TEXT,

    start_time TEXT,

    end_time TEXT,

    repeat_days TEXT,

    animation TEXT,

    popup_message TEXT,

    snooze_minutes INTEGER DEFAULT 10,

    enabled INTEGER DEFAULT 1,

    next_trigger DATETIME,

    last_completed DATETIME,

    created_at DATETIME DEFAULT (datetime('now','localtime'))

);
`).run();

    // ===============================
    // History
    // ===============================

   db.prepare(`
CREATE TABLE IF NOT EXISTS history (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    reminder_id INTEGER,

    progress INTEGER,

    target INTEGER,

    status TEXT,

    action_time TEXT,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP

);
`).run();

    // ===============================
    // Settings
    // ===============================

    db.prepare(`
        CREATE TABLE IF NOT EXISTS settings (

            key TEXT PRIMARY KEY,

            value TEXT

        );
    `).run();

    // ===============================
    // Analytics
    // ===============================

    db.prepare(`
CREATE TABLE IF NOT EXISTS analytics (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    reminder_id INTEGER,

    analytics_date TEXT,

    completed INTEGER,

    snoozed INTEGER,

    missed INTEGER

);
`).run();

    // ===============================
    // Profile
    // ===============================

    db.prepare(`
        CREATE TABLE IF NOT EXISTS profile (

            id INTEGER PRIMARY KEY,

            name TEXT,

            age INTEGER,

            occupation TEXT,

            created_at DATETIME DEFAULT CURRENT_TIMESTAMP

        );
    `).run();

    console.log("✅ Database schema ready.");

}

module.exports = createTables;