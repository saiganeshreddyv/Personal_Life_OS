const reminderService = require("./reminderService");

let scheduler = null;
let petWindow = null;

let currentReminder = null;

/*
==================================================
Prevent duplicate triggers
==================================================
*/

const triggeredReminders = new Map();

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
Start
==================================================
*/

function start() {

    stop();

    scheduler = setInterval(checkReminders, 1000);

    console.log("✅ Reminder Scheduler Started");

}

/*
==================================================
Stop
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
Main Checker
==================================================
*/

function checkReminders() {

    const reminders = reminderService.getReminders();

    const now = new Date();

    const currentHour =
        String(now.getHours()).padStart(2, "0");

    const currentMinute =
        String(now.getMinutes()).padStart(2, "0");

    const currentTime =
        `${currentHour}:${currentMinute}`;

    const currentDay =
        now.toLocaleDateString("en-US", {

            weekday: "short"

        });

    reminders.forEach(reminder => {

        if (!reminder.enabled)
            return;

        /*
        --------------------------------------
        Repeat Days
        --------------------------------------
        */

        if (
            reminder.repeat_days &&
            reminder.repeat_days !== "Every Day"
        ) {

            const days =
                reminder.repeat_days
                    .split(",")
                    .map(d => d.trim());

            if (!days.includes(currentDay))
                return;

        }

        /*
        --------------------------------------
        Fixed Reminder
        --------------------------------------
        */

        if (reminder.reminder_type === "fixed") {

            if (
                reminder.reminder_time === currentTime
            ) {

                triggerOnce(reminder);

            }

        }

        /*
        --------------------------------------
        Interval Reminder
        --------------------------------------
        */

        if (reminder.reminder_type === "interval") {

            if (
                !reminder.interval_minutes ||
                reminder.interval_minutes <= 0
            )
                return;

            let startHour = 0;
            let startMinute = 0;

            if (reminder.start_time) {

                const split =
                    reminder.start_time.split(":");

                startHour =
                    parseInt(split[0]);

                startMinute =
                    parseInt(split[1]);

            }

            const start =
                new Date(now);

            start.setHours(
                startHour,
                startMinute,
                0,
                0
            );

            if (now < start)
                return;

            if (reminder.end_time) {

                const split =
                    reminder.end_time.split(":");

                const end =
                    new Date(now);

                end.setHours(

                    parseInt(split[0]),
                    parseInt(split[1]),
                    59,
                    999

                );

                if (now > end)
                    return;

            }

            const diffMinutes =
                Math.floor(

                    (now - start) /

                    60000

                );

            if (

                diffMinutes %

                reminder.interval_minutes === 0

            ) {

                triggerOnce(reminder);

            }

        }

    });

}

/*
==================================================
Trigger Once Per Minute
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

    }, 60000);

    triggerReminder(reminder);

}

/*
==================================================
Trigger Reminder
==================================================
*/

function triggerReminder(reminder) {

    currentReminder = reminder;

    console.log("🔔 Reminder Triggered:", reminder.title);

    if (petWindow && !petWindow.isDestroyed()) {

        petWindow.webContents.send(
            "start-anim",
            reminder
        );

    }

}

function getCurrentReminder() {

    return currentReminder;

}

module.exports = {

    initialize,

    start,

    stop,

    getCurrentReminder

};