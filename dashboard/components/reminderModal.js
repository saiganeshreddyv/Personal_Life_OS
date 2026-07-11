const { ipcRenderer } = require("electron");

const modalHTML = `

<div id="reminderModal" class="modal-overlay">

    <div class="modal">

        <div class="modal-header">

            <h2>Add Reminder</h2>

            <button id="closeModal" class="close-btn">✕</button>

        </div>

        <div class="modal-body">

            <div class="form-group">

                <label>Reminder Name</label>

                <input
                    id="reminderTitle"
                    type="text"
                    placeholder="Drink Water">

            </div>

            <div class="form-group">

                <label>Category</label>

                <select id="category">

                    <option>Water</option>
                    <option>Medicine</option>
                    <option>Workout</option>
                    <option>Study</option>
                    <option>Health</option>
                    <option>Custom</option>

                </select>

            </div>

            <div class="form-group">

                <label id="targetLabel">
                    Target Glasses
                </label>

                <input
                    id="targetCount"
                    type="number"
                    value="8"
                    min="1">

            </div>

            <div class="form-group">

                <label>Reminder Type</label>

                <select id="reminderType">

                    <option value="interval">
                        Interval
                    </option>

                    <option value="fixed">
                        Fixed Time
                    </option>

                </select>

            </div>

            <div class="form-group">

                <label>Interval (Minutes)</label>

                <input
                    id="interval"
                    type="number"
                    value="60">

            </div>

            <div class="form-group">

                <label>Reminder Time</label>

                <input
                    id="time"
                    type="time">

            </div>

            <div class="form-group">

                <label>Start Time</label>

                <input
                    id="startTime"
                    type="time">

            </div>

            <div class="form-group">

                <label>End Time</label>

                <input
                    id="endTime"
                    type="time">

            </div>

            <div class="form-group full-width">

                <label>Repeat Days</label>

                <div id="repeatDays" class="days">

                    <label><input type="checkbox" value="Mon"> Mon</label>
                    <label><input type="checkbox" value="Tue"> Tue</label>
                    <label><input type="checkbox" value="Wed"> Wed</label>
                    <label><input type="checkbox" value="Thu"> Thu</label>
                    <label><input type="checkbox" value="Fri"> Fri</label>
                    <label><input type="checkbox" value="Sat"> Sat</label>
                    <label><input type="checkbox" value="Sun"> Sun</label>

                </div>

            </div>

            <div class="form-group">

                <label>Animation</label>

                <select id="animation">

                    <option>Walk</option>
                    <option>Wave</option>
                    <option>Jump</option>

                </select>

            </div>

            <div class="form-group">

                <label>Popup Message</label>

                <textarea
                    id="message"
                    rows="3"
                    placeholder="Time to drink water 💧"></textarea>

            </div>

        </div>

        <div class="modal-footer">

            <button
                id="cancelReminder"
                class="btn secondary-btn">

                Cancel

            </button>

            <button
                id="saveReminder"
                class="btn">

                Save Reminder

            </button>

        </div>

    </div>

</div>

`;

document.body.insertAdjacentHTML("beforeend", modalHTML);

const modal = document.getElementById("reminderModal");

modal.style.display = "none";

window.openReminderModal = () => {

    modal.style.display = "flex";

};

window.closeReminderModal = () => {

    modal.style.display = "none";

};

document.getElementById("closeModal").onclick = closeReminderModal;
document.getElementById("cancelReminder").onclick = closeReminderModal;

// --------------------------------------
// Dynamic Category Behaviour
// --------------------------------------

const category = document.getElementById("category");
const targetLabel = document.getElementById("targetLabel");
const targetCount = document.getElementById("targetCount");

let selectedUnit = "Glasses";

function updateCategoryFields() {

    switch (category.value) {

        case "Water":

            targetLabel.innerText = "Target Glasses";
            targetCount.value = 8;
            selectedUnit = "Glasses";
            break;

        case "Medicine":

            targetLabel.innerText = "Tablets Per Day";
            targetCount.value = 3;
            selectedUnit = "Tablets";
            break;

        case "Workout":

            targetLabel.innerText = "Workout Sessions";
            targetCount.value = 1;
            selectedUnit = "Sessions";
            break;

        case "Study":

            targetLabel.innerText = "Study Hours";
            targetCount.value = 4;
            selectedUnit = "Hours";
            break;

        case "Health":

            targetLabel.innerText = "Daily Target";
            targetCount.value = 1;
            selectedUnit = "Times";
            break;

        default:

            targetLabel.innerText = "Target";
            targetCount.value = 1;
            selectedUnit = "Times";

    }

}

updateCategoryFields();

category.addEventListener("change", updateCategoryFields);

// --------------------------------------
// Save Reminder
// --------------------------------------

document.getElementById("saveReminder").onclick = async () => {

    const repeatDays = [];

    document.querySelectorAll("#repeatDays input:checked")
        .forEach(day => {

            repeatDays.push(day.value);

        });

    const reminder = {

        title: document.getElementById("reminderTitle").value,

        category: category.value,

        type: document.getElementById("reminderType").value,

        interval: document.getElementById("interval").value,

        time: document.getElementById("time").value,

        startTime: document.getElementById("startTime").value,

        endTime: document.getElementById("endTime").value,

        repeatDays: repeatDays.join(","),

        targetCount: document.getElementById("targetCount").value,

        unit: selectedUnit,

        animation: document.getElementById("animation").value,

        message: document.getElementById("message").value

    };

    await ipcRenderer.invoke("save-reminder", reminder);

    await loadReminders();

    closeReminderModal();

};