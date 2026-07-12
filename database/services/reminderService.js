const db = require("../database");

// ===========================================
// Add Reminder
// ===========================================

function addReminder(reminder) {

    const stmt = db.prepare(`

        INSERT INTO reminders(

    title,
    category,
    target_count,
    unit,
    reminder_type,
    interval_minutes,
    reminder_time,
    start_time,
    end_time,
    repeat_days,
    animation,
    popup_message,
    next_trigger,
    last_completed

)

VALUES(

    ?,?,?,?,?,?,?,?,?,?,?,?,?,?

)

    `);

    let nextTrigger = null;

if (reminder.type === "interval") {

    const next = new Date();

    next.setMinutes(
        next.getMinutes() + Number(reminder.interval)
    );

    const pad = n => String(n).padStart(2, "0");

nextTrigger =
    `${next.getFullYear()}-${
        pad(next.getMonth() + 1)}-${
        pad(next.getDate())} ${
        pad(next.getHours())}:${
        pad(next.getMinutes())}:${
        pad(next.getSeconds())}`;

}

    stmt.run(

    reminder.title,
    reminder.category,
    reminder.targetCount,
    reminder.unit,
    reminder.type,
    reminder.interval,
    reminder.time,
    reminder.startTime,
    reminder.endTime,
    reminder.repeatDays,
    reminder.animation,
    reminder.message,

    nextTrigger,
    null    // last_completed

);

    console.log("✅ Reminder Saved:", reminder.title);

}

// ===========================================
// Get All Reminders
// ===========================================

function getReminders() {

    return db.prepare(`

        SELECT *

        FROM reminders

        ORDER BY

            enabled DESC,

            reminder_time ASC,

            id DESC

    `).all();

}



// ===========================================
// Get Enabled Reminders
// ===========================================

function getEnabledReminders() {

    return db.prepare(`

        SELECT *

        FROM reminders

        WHERE enabled = 1

        ORDER BY reminder_time ASC

    `).all();

}

// ===========================================
// Get Reminder By ID
// ===========================================
function getReminder(id){

    return db.prepare(`

        SELECT *

        FROM reminders

        WHERE id=?

    `).get(id);

}

// ===========================================
// Toggle Reminder
// ===========================================

function toggleReminder(id, enabled) {

    db.prepare(`

        UPDATE reminders

        SET enabled=?

        WHERE id=?

    `).run(

        enabled ? 1 : 0,

        id

    );

    console.log(

        enabled

            ? "✅ Reminder Enabled"

            : "⏸ Reminder Disabled",

        id

    );

}

// ===========================================
// Pause All
// ===========================================

function pauseAllReminders() {

    db.prepare(`

        UPDATE reminders

        SET enabled=0

    `).run();

    console.log("⏸ All reminders paused.");

}

// ===========================================
// Resume All
// ===========================================

function resumeAllReminders() {

    db.prepare(`

        UPDATE reminders

        SET enabled=1

    `).run();

    console.log("▶ All reminders resumed.");

}

// ===========================================
// Delete Reminder
// ===========================================

function deleteReminder(id){

    db.prepare(`

        DELETE FROM reminders

        WHERE id=?

    `).run(id);

}



// ===========================================
// Update Next Trigger
// ===========================================

function updateNextTrigger(id, dateTime) {

    db.prepare(`

        UPDATE reminders

        SET next_trigger=?

        WHERE id=?

    `).run(dateTime, id);

}



// ===========================================
// Update Last Completed
// ===========================================

function updateLastCompleted(id, dateTime) {

    db.prepare(`

        UPDATE reminders

        SET last_completed=?

        WHERE id=?

    `).run(dateTime, id);

}


// ===========================================
// Clear Next Trigger
// ===========================================

function clearNextTrigger(id){

    db.prepare(`

        UPDATE reminders

        SET next_trigger=NULL

        WHERE id=?

    `).run(id);

}


// ===========================================
// Update Reminder
// ===========================================
function updateReminder(reminder) {

    db.prepare(`

        UPDATE reminders

        SET

            title=?,
            category=?,
            target_count=?,
            unit=?,
            reminder_type=?,
            interval_minutes=?,
            reminder_time=?,
            start_time=?,
            end_time=?,
            repeat_days=?,
            animation=?,
            popup_message=?

        WHERE id=?

    `).run(

        reminder.title,
        reminder.category,
        reminder.targetCount,
        reminder.unit,
        reminder.type,
        reminder.interval,
        reminder.time,
        reminder.startTime,
        reminder.endTime,
        reminder.repeatDays,
        reminder.animation,
        reminder.message,

        reminder.id

    );

}
module.exports = {

    addReminder,

    getReminders,

    getEnabledReminders,

    getReminder,

    toggleReminder,

    pauseAllReminders,

    resumeAllReminders,

    updateReminder,

    deleteReminder,

    updateNextTrigger,

    updateLastCompleted,

    clearNextTrigger

};