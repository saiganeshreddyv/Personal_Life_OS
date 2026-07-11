const db = require("../database");

// ==========================================
// Add History
// ==========================================
function addHistory(data) {

    db.prepare(`

        INSERT INTO history(

            reminder_id,
            progress,
            target,
            status,
            action_time

        )

        VALUES(?,?,?,?,?)

    `).run(

        data.reminderId,

        data.progress,

        data.target,

        data.status,

        new Date().toTimeString().slice(0,5)

    );

}

// ==========================================
// Today's History
// ==========================================

function getTodayHistory() {

    return db.prepare(`

        SELECT *

        FROM history

        WHERE DATE(created_at)=DATE('now','localtime')

        ORDER BY created_at DESC

    `).all();

}

// ==========================================
// Recent History
// ==========================================

function getRecentHistory(limit = 20) {

    return db.prepare(`

        SELECT

            history.*,

            reminders.title,

            reminders.category

        FROM history

        LEFT JOIN reminders

        ON history.reminder_id = reminders.id

        ORDER BY history.created_at DESC

        LIMIT ?

    `).all(limit);

}

// ==========================================
// Clear History
// ==========================================

function clearHistory() {

    db.prepare(`DELETE FROM history`).run();

}

module.exports = {

    addHistory,

    getTodayHistory,

    getRecentHistory,

    clearHistory

};