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


// ==========================================
// Today's Progress For Reminder
// ==========================================

function getTodayProgress(reminderId) {

    const row = db.prepare(`

        SELECT COUNT(*) AS completed

        FROM history

        WHERE reminder_id = ?

        AND status = 'Completed'

        AND DATE(created_at)=DATE('now','localtime')

    `).get(reminderId);

    return row.completed;

}

// ==========================================
// Today's Progress Details
// ==========================================
function getTodayProgressDetails(reminderId) {

    // Get today's completed count
    const history = db.prepare(`

        SELECT
            COUNT(*) AS completed

        FROM history

        WHERE reminder_id = ?
        AND status = 'Completed'
        AND DATE(created_at)=DATE('now','localtime')

    `).get(reminderId);

    // Get target from reminder
    const reminder = db.prepare(`

        SELECT target_count

        FROM reminders

        WHERE id = ?

    `).get(reminderId);

    return {

        completed: history?.completed || 0,

        target: reminder?.target_count || 0

    };

}


module.exports = {

    addHistory,

    getTodayHistory,
    getTodayProgress,

    getTodayProgressDetails,

    getRecentHistory,

    clearHistory
};