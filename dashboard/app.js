async function loadPage(page) {

    try {

        const response = await fetch(`pages/${page}.html`);

        const html = await response.text();

        document.getElementById("content").innerHTML = html;

        switch (page) {

            case "reminders":

                await loadReminders();

                break;

            case "history":

                await loadHistory();

                break;

        }

    }

    catch (err) {

        console.error(err);

    }

}

loadPage("reminders");

// ======================================
// Sidebar Navigation
// ======================================

document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", () => {

        document
            .querySelectorAll(".nav-item")
            .forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        loadPage(button.dataset.page);

    });

});

// ======================================
// Global Buttons
// ======================================

document.addEventListener("click", (e) => {

    if (!e.target.classList.contains("btn"))
        return;

    const text = e.target.innerText;

    if (text.includes("New Reminder")) {

        openReminderModal();

    }

});

// ======================================
// Dashboard
// ======================================

async function loadDashboard() {

    try {

        const data =
            await ipcRenderer.invoke("get-dashboard");

        // Greeting

        const greeting =
            document.getElementById("greeting");

        if (greeting)
            greeting.innerHTML =
                `${data.greeting}, Sai 👋`;

        // Date

        const today =
            document.getElementById("todayDate");

        if (today)
            today.innerHTML =
                data.today;

        // Water

        const water =
            document.getElementById("waterProgress");

        if (water)
            water.innerHTML =
                `${data.water.completed} / ${data.water.target}`;

        // Streak

        const streak =
            document.getElementById("streak");

        if (streak)
            streak.innerHTML =
                `${data.streak} Days`;

        // Completion

        const completion =
            document.getElementById("completion");

        if (completion)
            completion.innerHTML =
                `${data.completion}%`;

        // Next Reminder

        const nextName =
            document.getElementById("nextReminderName");

        if (nextName)
            nextName.innerHTML =
                data.next.title;

        const nextTime =
            document.getElementById("nextReminderTime");

        if (nextTime)
            nextTime.innerHTML =
                data.next.reminder_time || "--";

        // Upcoming

        const upcomingTitle =
            document.getElementById("upcomingTitle");

        if (upcomingTitle)
            upcomingTitle.innerHTML =
                data.next.title;

        const upcomingMessage =
            document.getElementById("upcomingMessage");

        if (upcomingMessage)
            upcomingMessage.innerHTML =
                data.next.popup_message || "No Message";

        const upcomingCountdown =
            document.getElementById("upcomingCountdown");

        if (upcomingCountdown)
            upcomingCountdown.innerHTML =
                data.next.reminder_time || "--";

        // Today's Activity

        const activity =
            document.getElementById("todayActivity");

        if (activity) {

            activity.innerHTML = "";

            if (data.activity.length === 0) {

                activity.innerHTML =
                    "<li>No activity today.</li>";

            }

            else {

                data.activity.forEach(item => {

                    let icon = "📌";

                    if (item.status === "Completed")
                        icon = "✅";

                    else if (item.status === "Snoozed")
                        icon = "⏰";

                    else if (item.status === "Missed")
                        icon = "❌";

                    activity.innerHTML += `

                        <li>

                            ${icon}
                            ${item.reminder_id}

                            <small>

                                ${item.action_time}

                            </small>

                        </li>

                    `;

                });

            }

        }

    }

    catch (err) {

        console.error(err);

    }

}

// ======================================
// Reminders
// ======================================

async function loadReminders() {

    try {

        const reminders =
            await ipcRenderer.invoke("get-reminders");

        const container =
            document.getElementById("remindersContainer");
        document.getElementById("walkVideo").onclick = ()=>{

    chooseVideo("walk");

};

document.getElementById("completeVideo").onclick = ()=>{

    chooseVideo("complete");

};

document.getElementById("snoozeVideo").onclick = ()=>{

    chooseVideo("snooze");

};

document.getElementById("saveVideos").onclick =

    savePetVideos;

await loadPetVideos();
        if (!container)
            return;

        container.innerHTML = "";

        if (reminders.length === 0) {

            container.innerHTML = `

                <div class="empty-state">

                    <h2>No reminders found</h2>

                    <p>Create your first reminder.</p>

                </div>

            `;

            return;

        }

        for (const reminder of reminders) {

    const progress = await ipcRenderer.invoke(

    "get-reminder-progress",

    reminder.id

);

reminder.completed = progress.completed;
reminder.progressTarget = progress.target;

    container.insertAdjacentHTML(

        "beforeend",

        createReminderCard(reminder)

    );

}

    }

    catch (err) {

        console.error(err);

    }

}
// ======================================
// Pet Videos
// ======================================

let petVideoPaths = {

    walk: "",

    complete: "",

    snooze: ""

};

// ======================================
// Choose Video
// ======================================

async function chooseVideo(type){

    const filePath = await ipcRenderer.invoke(

        "pick-pet-video",

        type

    );

    if(!filePath)
        return;

    petVideoPaths[type] = filePath;

    const fileName =

        filePath.split("\\").pop();

    document.getElementById(

        type + "Name"

    ).innerHTML =

        "✅ " + fileName;

}

// ======================================
// Load Saved Videos
// ======================================

async function loadPetVideos(){

    petVideoPaths =

        await ipcRenderer.invoke(

            "get-pet-videos"

        );

    ["walk","complete","snooze"].forEach(type=>{

        if(

            petVideoPaths[type]

        ){

            document.getElementById(

                type + "Name"

            ).innerHTML =

                "✅ " +

                petVideoPaths[type]

                .split("\\")

                .pop();

        }

    });

}

// ======================================
// Save Videos
// ======================================

// async function savePetVideos(){

//     await ipcRenderer.invoke(

//         "save-pet-videos",

//         petVideoPaths

//     );

//     alert("✅ Videos Saved Successfully.");

// }


async function savePetVideos(){

    await ipcRenderer.invoke(
        "save-pet-videos",
        petVideoPaths
    );

    // Reload in the settings page
    await loadPetVideos();

    // Tell the pet window to reload
    ipcRenderer.send("reload-pet-videos");

    showSuccessDialog(
    "Videos Saved",
    "Pet videos have been saved successfully."
);

}


function showSuccessDialog(title, message) {

    console.log("Success dialog opened");

    const dialog = document.createElement("div");

    dialog.className = "custom-dialog-overlay";

    dialog.innerHTML = `
        <div class="custom-dialog">

            <div class="dialog-icon success">
                ✅
            </div>

            <h2>${title}</h2>

            <p>${message}</p>

            <button class="btn" id="successOk">
                OK
            </button>

        </div>
    `;

    document.body.appendChild(dialog);

    document.getElementById("successOk").onclick = () => {

        dialog.remove();

    };

}

function getCategoryIcon(category){

    const icons = {

        Water:"💧",
        Medicine:"💊",
        Workout:"🏋️",
        Study:"📚",
        Health:"❤️",
        Eye:"👀",
        Custom:"📌"

    };

    return icons[category] || "📌";

}
// ======================================
// History
// ======================================

async function loadHistory() {

    try {

        const history =
            await ipcRenderer.invoke("get-history");

        const tbody =
            document.getElementById("historyTableBody");

        if (!tbody)
            return;

        tbody.innerHTML = "";

        if (history.length === 0) {

            tbody.innerHTML = `

                <tr>

                    <td colspan="6" style="text-align:center;padding:30px;">

                        No history found.

                    </td>

                </tr>

            `;

            return;

        }

        history.forEach(item => {

            let statusClass = item.status.toLowerCase();

            let icon = "📌";

            if (item.reminder_id == 1) icon = "💧";

            tbody.innerHTML += `

                <tr>

                    <td>

                        ${new Date(item.created_at).toLocaleDateString()}

                    </td>

                    <td>

                        ${item.action_time}

                    </td>

                    <td>

                        ${item.title}

                    </td>

                    <td>

                        ${getCategoryIcon(item.category)} ${item.category}

                    </td>

                    <td>

                        <span class="status ${statusClass}">

                            ${item.status}

                        </span>

                    </td>

                    <td>

                        --

                    </td>

                </tr>

            `;

        });

    }

    catch(err){

        console.error(err);

    }

}
// ======================================
// Auto Refresh Dashboard
// ======================================

ipcRenderer.on("refresh-dashboard", async () => {

    const greeting = document.getElementById("greeting");

    if (greeting) {

        await loadDashboard();

    }

    const historyTable =
        document.getElementById("historyTableBody");

    if (historyTable) {

        await loadHistory();

    }

});

// ======================================

window.loadDashboard = loadDashboard;
window.loadReminders = loadReminders;
window.loadHistory = loadHistory;

// ======================================
// Dashboard Quick Actions
// ======================================

async function openAddReminder() {

    await loadPage("reminders");

    setTimeout(() => {

        const btn = [...document.querySelectorAll(".btn")].find(b =>
            b.textContent.includes("New Reminder")
        );

        if (btn) btn.click();

    }, 100);

}

async function pauseAllDashboard() {

    await ipcRenderer.invoke("pause-all-reminders");

    await loadDashboard();

}

async function toggleReminder(id, enabled) {

    await ipcRenderer.invoke(
        "toggle-reminder",
        id,
        enabled
    );

    await loadReminders();

    const greeting = document.getElementById("greeting");

    if (greeting) {

        await loadDashboard();

    }

}

window.toggleReminder = toggleReminder;

function testPetDashboard() {

    ipcRenderer.invoke("test-pet");

}

window.openAddReminder = openAddReminder;
window.pauseAllDashboard = pauseAllDashboard;
window.testPetDashboard = testPetDashboard;


// ======================================
// Edit & Delete Buttons
// ======================================

document.addEventListener("click", async (e) => {

    // ---------------- Edit ----------------

    if (e.target.classList.contains("edit-btn")) {

        const id = Number(e.target.dataset.id);

        await openEditReminder(id);

    }

    // ---------------- Delete ----------------

    if (e.target.classList.contains("delete-btn")) {

    const id = Number(e.target.dataset.id);

    showConfirmDialog(

        "Delete Reminder",

        "Are you sure you want to delete this reminder?",

        async ()=>{

            await ipcRenderer.invoke(

                "delete-reminder",

                id

            );

            await loadReminders();

        }

    );

}

});