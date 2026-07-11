const db = require("../database");

// ===========================================
// Helpers
// ===========================================

function getToday() {

    return new Date().toISOString().split("T")[0];

}

function getGreeting() {

    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12)
        return "Good Morning";

    if (hour >= 12 && hour < 17)
        return "Good Afternoon";

    if (hour >= 17 && hour < 21)
        return "Good Evening";

    return "Good Night";

}

function getTodayDate() {

    return new Date().toLocaleDateString("en-IN", {

        weekday: "long",

        day: "numeric",

        month: "long",

        year: "numeric"

    });

}

// ===========================================
// Water Progress
// ===========================================

function getWaterProgress() {

    const reminder = db.prepare(`

        SELECT
            id,
            target_count,
            unit

        FROM reminders

        WHERE category='Water'
        AND enabled=1

        LIMIT 1

    `).get();

    if (!reminder) {

        return {

            completed: 0,

            target: 0,

            unit: "Glasses"

        };

    }

    const completed = db.prepare(`

        SELECT COUNT(*) total

        FROM history

        WHERE reminder_id=?

        AND status='Completed'

        AND DATE(created_at)=?

    `).get(

        reminder.id,

        getToday()

    );

    return {

        completed: completed.total,

        target: reminder.target_count || 8,

        unit: reminder.unit || "Glasses"

    };

}

// ===========================================
// Completion Percentage
// ===========================================

function getCompletion() {

    const total = db.prepare(`

        SELECT COUNT(*) total

        FROM reminders

        WHERE enabled=1

    `).get().total;

    if (total === 0)
        return 0;

    const completed = db.prepare(`

        SELECT COUNT(*) total

        FROM history

        WHERE status='Completed'

        AND DATE(created_at)=?

    `).get(

        getToday()

    ).total;

    return Math.round(

        (completed / total) * 100

    );

}

// ===========================================
// Next Reminder
// ===========================================

function getNextReminder() {

    const now = new Date();

    const currentTime =

        now.toTimeString().slice(0,5);

    const next = db.prepare(`

        SELECT *

        FROM reminders

        WHERE enabled=1

        AND reminder_time>=?

        ORDER BY reminder_time

        LIMIT 1

    `).get(

        currentTime

    );

    if(!next){

        return {

            title:"No Reminder",

            reminder_time:"--",

            animation:"Walk",

            popup_message:""

        };

    }

    return next;

}

// ===========================================
// Streak
// ===========================================

function getCurrentStreak(){

    const rows = db.prepare(`

        SELECT DISTINCT

            DATE(created_at) day

        FROM history

        WHERE status='Completed'

        ORDER BY day DESC

    `).all();

    if(rows.length===0)
        return 0;

    let streak=0;

    let current=new Date();

    while(true){

        const date=current

            .toISOString()

            .split("T")[0];

        const found=rows.find(

            r=>r.day===date

        );

        if(found){

            streak++;

            current.setDate(

                current.getDate()-1

            );

        }

        else{

            break;

        }

    }

    return streak;

}

// ===========================================
// Total Reminders
// ===========================================

function getReminderCount(){

    return db.prepare(`

        SELECT COUNT(*) total

        FROM reminders

        WHERE enabled=1

    `).get().total;

}

// ===========================================
// Today's Activity
// ===========================================
function getTodayActivity() {

    return db.prepare(`

        SELECT

            reminder_id,

            progress,

            target,

            status,

            action_time

        FROM history

        WHERE DATE(created_at)=?

        ORDER BY created_at DESC

        LIMIT 10

    `).all(

        getToday()

    );

}
// ===========================================
// Today's Schedule
// ===========================================

function getTodaySchedule() {

    return db.prepare(`

        SELECT

            id,

            title,

            category,

            reminder_time,

            reminder_type,

            interval_minutes,

            animation

        FROM reminders

        WHERE enabled=1

        ORDER BY reminder_time ASC

    `).all();

}

// ===========================================
// Weekly Progress
// ===========================================

function getWeeklyProgress() {

    return db.prepare(`

        SELECT

            DATE(created_at) day,

            COUNT(*) completed

        FROM history

        WHERE status='Completed'

        GROUP BY DATE(created_at)

        ORDER BY day DESC

        LIMIT 7

    `).all();

}

// ===========================================
// AI Insight
// ===========================================

function getAIInsight() {

    const completion = getCompletion();

    if (completion >= 100)
        return "Excellent! You completed every reminder today.";

    if (completion >= 80)
        return "Great job! You're staying consistent today.";

    if (completion >= 60)
        return "You're doing well. Keep the momentum going.";

    if (completion >= 30)
        return "You've started well. Try to complete a few more reminders.";

    return "Let's begin your day by completing your next reminder.";

}

// ===========================================
// Dashboard Data
// ===========================================

function getDashboardData() {

    return {

        greeting: getGreeting(),

        today: getTodayDate(),

        reminderCount: getReminderCount(),

        water: getWaterProgress(),

        completion: getCompletion(),

        streak: getCurrentStreak(),

        next: getNextReminder(),

        schedule: getTodaySchedule(),

        activity: getTodayActivity(),

        weekly: getWeeklyProgress(),

        insight: getAIInsight()

    };

}

// ===========================================
// Exports
// ===========================================

module.exports = {

    getGreeting,

    getTodayDate,

    getWaterProgress,

    getCompletion,

    getNextReminder,

    getCurrentStreak,

    getReminderCount,

    getTodayActivity,

    getTodaySchedule,

    getWeeklyProgress,

    getAIInsight,

    getDashboardData

};