function getReminderIcon(category) {

    const icons = {
        Water: "💧",
        Medicine: "💊",
        Health: "❤️",
        Workout: "🏋️",
        Study: "📚",
        Eye: "👀",
        Custom: "📌"
    };

    return icons[category] || "📌";

}

window.createReminderCard = function(reminder){

    const reminderText =
        reminder.reminder_type === "interval"
            ? `Every ${reminder.interval_minutes} Minutes`
            : (reminder.reminder_time || "--");

    const timeText =
        reminder.start_time && reminder.end_time
            ? `${reminder.start_time} - ${reminder.end_time}`
            : (reminder.reminder_time || "--");

    const repeatText =
        reminder.repeat_days || "Every Day";

    return `
    <div class="card reminder-card">

        <div class="reminder-top">

            <div class="reminder-icon">
                ${getReminderIcon(reminder.category)}
            </div>

            <div class="reminder-info">

                <h3>${reminder.title}</h3>

                <p>${reminderText}</p>

            </div>

            <label class="switch">

                <input
    type="checkbox"
    ${reminder.enabled ? "checked" : ""}
    onchange="toggleReminder(${reminder.id}, this.checked)">

                <span class="slider"></span>

            </label>

        </div>

        <div class="reminder-details">

            <div>

                <strong>Time</strong>

                <span>${timeText}</span>

            </div>

            <div>

                <strong>Repeat</strong>

                <span>${repeatText}</span>

            </div>

            <div>

                <strong>Animation</strong>

                <span>${reminder.animation}</span>

            </div>

        </div>

        <div class="card-actions">

            <button
                class="btn small-btn"
                data-id="${reminder.id}">

                Edit

            </button>

            <button
                class="btn delete-btn"
                data-id="${reminder.id}">

                Delete

            </button>

        </div>

    </div>
    `;

}