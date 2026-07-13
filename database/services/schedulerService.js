const reminderService = require("./reminderService");
const historyService = require("./historyService");

let scheduler = null;
let petWindow = null;

let currentReminder = null;

// Prevent duplicate triggers
const triggeredReminders = new Map();

// Snoozed reminders (reminderId -> Date)
const snoozedReminders = new Map();

/*
==================================================
Initialize
==================================================
*/

function initialize(window) {

    petWindow = window;

}

/*
==================================================
Start Scheduler
==================================================
*/

function start() {

    stop();

    scheduler = setInterval(checkReminders, 1000);

    console.log("✅ Reminder Scheduler Started");

}

/*
==================================================
Stop Scheduler
==================================================
*/

function stop() {

    if (scheduler) {

        clearInterval(scheduler);

        scheduler = null;

    }

}

/*
==================================================
Main Reminder Checker
==================================================
*/

function checkReminders() {

    const reminders = reminderService.getReminders();

    const now = new Date();

    reminders.forEach(reminder => {

        if (!reminder.enabled)
            return;
        

        // -------------------------
// Daily Target Completed?
// -------------------------

if (
    reminder.target_count &&
    reminder.target_count > 0
) {

    const completed =
        historyService.getTodayProgress(
            reminder.id
        );

    if (completed >= reminder.target_count) {

        return;

    }

}
        // -------------------------
        // Repeat Days
        // -------------------------

        if (
            reminder.repeat_days &&
            reminder.repeat_days !== "" &&
            reminder.repeat_days !== "Every Day"
        ) {

            const today =
                now.toLocaleDateString("en-US", {
                    weekday: "short"
                });

            const days =
                reminder.repeat_days
                    .split(",")
                    .map(day => day.trim());

            if (!days.includes(today))
                return;

        }

        // -------------------------
        // Snoozed Reminder
        // -------------------------

        if (snoozedReminders.has(reminder.id)) {

            const nextTime =
                snoozedReminders.get(reminder.id);

            if (now >= nextTime) {

                snoozedReminders.delete(reminder.id);

                triggerReminder(reminder);

            }

            return;

        }

        // -------------------------
        // Fixed Reminder
        // -------------------------

        if (reminder.reminder_type === "fixed") {

            checkFixedReminder(
                reminder,
                now
            );

            return;

        }

        // -------------------------
        // Interval Reminder
        // -------------------------

        if (reminder.reminder_type === "interval") {

            checkIntervalReminder(
                reminder,
                now
            );

        }

    });

}

/*
==================================================
Fixed Reminder
==================================================
*/

function checkFixedReminder(reminder, now) {

    const currentTime =

        now.toTimeString().slice(0, 5);

    if (
        reminder.reminder_time === currentTime
    ) {

        triggerOnce(reminder);

    }

}

/*
==================================================
Interval Reminder
==================================================
*/

// function checkIntervalReminder(reminder, now) {

//     if (
//         !reminder.interval_minutes ||
//         reminder.interval_minutes <= 0
//     )
//         return;

//     let start = new Date(now);

//     if (reminder.start_time) {

//         const split =
//             reminder.start_time.split(":");

//         start.setHours(
//             Number(split[0]),
//             Number(split[1]),
//             0,
//             0
//         );

//     }
//     else {

//         start.setHours(0,0,0,0);

//     }

//     if (now < start)
//         return;

//     if (reminder.end_time) {

//         const split =
//             reminder.end_time.split(":");

//         let end = new Date(now);

//         end.setHours(
//             Number(split[0]),
//             Number(split[1]),
//             59,
//             999
//         );

//         if (now > end)
//             return;

//     }

//     const diffMinutes =
//         Math.floor(
//             (now - start) / 60000
//         );

//     if (
//         diffMinutes %
//         reminder.interval_minutes === 0
//     ) {

//         triggerOnce(reminder);

//     }

// }
function checkIntervalReminder(reminder, now) {

    if (!reminder.next_trigger)
        return;

    const nextTrigger = new Date(
        reminder.next_trigger.replace(" ", "T")
    );

    // Wait until the scheduled time
    if (now < nextTrigger)
        return;

    // Respect start time
    if (reminder.start_time) {

        const [h, m] = reminder.start_time.split(":");

        const start = new Date(now);

        start.setHours(
            Number(h),
            Number(m),
            0,
            0
        );

        if (now < start)
            return;
    }

    // Respect end time
    if (reminder.end_time) {

        const [h, m] = reminder.end_time.split(":");

        const end = new Date(now);

        end.setHours(
            Number(h),
            Number(m),
            59,
            999
        );

        if (now > end)
            return;
    }

    triggerOnce(reminder);

}
/*
==================================================
Trigger Only Once Per Minute
==================================================
*/

function triggerOnce(reminder) {

    const key =

        reminder.id +

        "-" +

        new Date()
            .toISOString()
            .slice(0,16);

    if (
        triggeredReminders.has(key)
    )
        return;

    triggeredReminders.set(
        key,
        true
    );

    setTimeout(() => {

        triggeredReminders.delete(key);

    },60000);

    triggerReminder(reminder);

}

/*
==================================================
Trigger Reminder
==================================================
*/

function triggerReminder(reminder) {

    // Already showing a reminder?
    if (currentReminder) {
        return;
    }

    currentReminder = reminder;

    console.log("🔔 Reminder Triggered:", reminder.title);

    console.log("petWindow exists:", !!petWindow);

console.log("petWindow destroyed:",
    petWindow?.isDestroyed());

console.log("Pet URL:",
    petWindow?.webContents.getURL());

    if (petWindow && !petWindow.isDestroyed()) {

        petWindow.webContents.send(
            "start-anim",
            reminder
        );

    }

}

/*
==================================================
Snooze Current Reminder
==================================================
*/

function snoozeCurrentReminder(minutes = 10) {

    if (!currentReminder)
        return;

    const reminder = currentReminder;

    currentReminder = null;

    const nextTime = new Date();

    nextTime.setMinutes(
        nextTime.getMinutes() + minutes
    );

    snoozedReminders.set(
        reminder.id,
        nextTime
    );

    console.log(
        `😴 Snoozed until ${nextTime.toLocaleTimeString()}`
    );

}

/*
==================================================
Complete Current Reminder
==================================================
*/

function completeCurrentReminder() {

    if (!currentReminder)
        return;

    const reminderId = currentReminder.id;

    currentReminder = null;

    // Block this reminder for 60 seconds
    const key =
        reminderId +
        "-" +
        new Date()
            .toISOString()
            .slice(0,16);

    triggeredReminders.set(key, true);

    setTimeout(() => {

        triggeredReminders.delete(key);

    },60000);

}



/*
==================================================
Get Current Reminder
==================================================
*/

function getCurrentReminder() {

    return currentReminder;

}

/*
==================================================
Exports
==================================================
*/

module.exports = {

    initialize,

    start,

    stop,

    getCurrentReminder,

    snoozeCurrentReminder,

    completeCurrentReminder

};