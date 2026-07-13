const {
    app,
    BrowserWindow,
    screen,
    ipcMain,
    dialog
} = require("electron");

const fs = require("fs");
const path = require("path");
const { Tray, Menu, nativeImage } = require("electron");

const initializeDatabase = require("./database/init");

const reminderService = require("./database/services/reminderService");
const historyService = require("./database/services/historyService");
const schedulerService = require("./database/services/schedulerService");

const settingsService = require("./database/services/settingsService");

let dash;
let pet;
let popup = null;
let progressPopup = null;

let tray = null;
let isQuiting = false;

app.whenReady().then(async () => {

    initializeDatabase();

    app.setLoginItemSettings({

        openAtLogin: true

    });

    const { width, height } =
        screen.getPrimaryDisplay().workAreaSize;

    // ==========================================
    // Dashboard Window
    // ==========================================

    dash = new BrowserWindow({

        width: 1500,

        height: 1000,

        title: "Personal Life OS",

        webPreferences: {

            nodeIntegration: true,

            contextIsolation: false

        }

    });

    dash.loadFile("dashboard/index.html");

    // ==========================================
    // Tray
    // ==========================================

    const trayIcon = nativeImage.createFromPath(

        path.join(__dirname, "assets", "icon.ico")

    );

    tray = new Tray(trayIcon);

    tray.setToolTip("Personal Life OS");

    tray.setContextMenu(

        Menu.buildFromTemplate([

            {

                label: "Open Personal Life OS",

                click() {

                    dash.show();

                    dash.focus();

                }

            },

            {

                type: "separator"

            },

            {

                label: "Exit",

                click() {

                    isQuiting = true;

                    app.quit();

                }

            }

        ])

    );

    tray.on("double-click", () => {

        dash.show();

        dash.focus();

    });

    // ==========================================
    // Desktop Pet
    // ==========================================

    pet = new BrowserWindow({

        width,

        height,

        transparent: true,

        frame: false,

        alwaysOnTop: true,

        skipTaskbar: true,

        hasShadow: false,

        resizable: false,

        movable: false,

        fullscreenable: false,

        webPreferences: {

            nodeIntegration: true,

            contextIsolation: false

        }

    });

    pet.loadFile("pet/pet.html");

    pet.setIgnoreMouseEvents(true, {

        forward: true

    });

    // ==========================================
    // Scheduler
    // ==========================================

    schedulerService.initialize(pet);

    schedulerService.start();

    // ==========================================
    // Reminder APIs
    // ==========================================

    ipcMain.handle("save-reminder", (event, reminder) => {

        reminderService.addReminder(reminder);

        schedulerService.stop();

        schedulerService.start();

        return true;

    });

    ipcMain.handle("get-reminders", () => {

        return reminderService.getReminders();

    });

    ipcMain.handle("toggle-reminder", (event, id, enabled) => {

        reminderService.toggleReminder(id, enabled);

        schedulerService.stop();

        schedulerService.start();

        return true;

    });

    ipcMain.handle("pause-all-reminders", () => {

        reminderService.pauseAllReminders();

        schedulerService.stop();

        schedulerService.start();

        return true;

    });

    ipcMain.handle("resume-all-reminders", () => {

        reminderService.resumeAllReminders();

        schedulerService.stop();

        schedulerService.start();

        return true;

    });


    // ======================================
// Pet Video APIs
// ======================================

ipcMain.handle("save-pet-videos", (event, videos) => {

    console.log("📥 Received videos:", videos);

    settingsService.savePetVideos(videos);

    console.log("✅ Saved to settings table");

    return true;

});

ipcMain.handle("get-pet-videos", () => {

    return settingsService.getPetVideos();

});


// ======================================
// Pick & Save Pet Video
// ======================================

ipcMain.handle("pick-pet-video", async (event, type) => {

    const result = await dialog.showOpenDialog({

        title: "Select Animation",

        properties: ["openFile"],

        filters: [

            {

                name: "Videos",

                extensions: [

                    "mp4",
                    "mov",
                    "avi",
                    "mkv",
                    "webm",
                    "wmv",
                    "flv",
                    "m4v",
                    "mpeg",
                    "mpg"

                ]

            }

        ]

    });

    if (result.canceled) {

        return null;

    }

    const source = result.filePaths[0];

    const videosFolder = path.join(

        app.getPath("userData"),

        "videos"

    );

    if (!fs.existsSync(videosFolder)) {

        fs.mkdirSync(videosFolder, {

            recursive: true

        });

    }

    const extension =
        path.extname(source);

    const destination = path.join(

        videosFolder,

        `${type}${extension}`

    );

    fs.copyFileSync(

        source,

        destination

    );

    console.log("✅ Video Copied:");

    console.log(destination);

    return destination;

});

    // ==========================================
    // Trigger Pet
    // ==========================================

    ipcMain.on("trigger-pet", () => {

        if (pet && !pet.isDestroyed()) {

            pet.webContents.send("start-anim");

        }

    });


    ipcMain.on("reload-pet-videos", () => {

        console.log("📤 Sending reload event to pet window");

    if (pet && !pet.isDestroyed()) {

        pet.webContents.send("reload-pet-videos");

    }

});
    // ==========================================
    // Show Popup
    // ==========================================
// ==========================================
// Show Popup
// ==========================================

ipcMain.on("show-popup", async (event, reminder) => {

    try {

        if (popup && !popup.isDestroyed()) {

            popup.close();

        }

        popup = new BrowserWindow({

            width: 320,

            height: 210,

            frame: false,

            transparent: true,

            alwaysOnTop: true,

            skipTaskbar: true,

            resizable: false,

            movable: false,

            minimizable: false,

            maximizable: false,

            fullscreenable: false,

            show: false,

            webPreferences: {

                nodeIntegration: true,

                contextIsolation: false

            }

        });

        popup.setPosition(

            width - 360,

            Math.floor(height / 2 - 10)

        );

        popup.loadFile("pet/popup.html");

        popup.webContents.once("did-finish-load", () => {

            popup.webContents.send(
                "popup-data",
                reminder
            );

            popup.show();

        });

        popup.on("closed", () => {

            popup = null;

        });

    }

    catch(err){

        console.error(err);

    }

});
//     ipcMain.on("show-popup", async () => {

//         try {

//             if (popup && !popup.isDestroyed()) {

//                 popup.close();

//                 popup = null;

//             }

//             popup = new BrowserWindow({

//                 width: 360,

//                 height: 260,

//                 frame: false,

//                 transparent: true,

//                 alwaysOnTop: true,

//                 skipTaskbar: true,

//                 resizable: false,

//                 movable: false,

//                 show: false,

//                 webPreferences: {

//                     nodeIntegration: true,

//                     contextIsolation: false

//                 }

//             });

//             popup.webContents.once("did-finish-load", () => {

//     const reminder =
//         schedulerService.getCurrentReminder();

//     console.log("Sending popup:", reminder);

//     popup.webContents.send(
//         "popup-data",
//         reminder
//     );

// });

// await popup.loadFile("pet/popup.html");

// if (!popup || popup.isDestroyed()) {

//     return;

// }

//             popup.setPosition(

//     width - 380,

//     Math.floor(height / 2 - 20)

// );

//             popup.show();
            
//             popup.on("closed", () => {

//                 popup = null;

//             });

//         }

//         catch (err) {

//             console.error("Popup Error:", err);

//         }

//     });

    // ==========================================
    // Pet Complete
    // ==========================================
    ipcMain.on("pet-complete", async () => {

    const reminder = schedulerService.getCurrentReminder();

    if (!reminder)
        return;

    // Save history first
    historyService.addHistory({

        reminderId: reminder.id,

        progress: 1,

        target: reminder.target_count || 1,

        status: "Completed"

    });

    // ==========================================
// Update Next Trigger
// ==========================================

if (reminder.reminder_type === "interval") {

    const next = new Date(reminder.next_trigger.replace(" ", "T"));

    next.setMinutes(
        next.getMinutes() + reminder.interval_minutes
    );

    const pad = n => String(n).padStart(2, "0");

    const nextTrigger =
        `${next.getFullYear()}-${
            pad(next.getMonth() + 1)}-${
            pad(next.getDate())} ${
            pad(next.getHours())}:${
            pad(next.getMinutes())}:${
            pad(next.getSeconds())}`;

    reminderService.updateNextTrigger(
        reminder.id,
        nextTrigger
    );

}

    const progress =
    historyService.getTodayProgressDetails(
        reminder.id
    );

global.lastProgress = {

    completed: progress.completed,

    target: progress.target,

    title: reminder.title,

    category: reminder.category,

    unit: reminder.unit

};

    // Now clear current reminder
    schedulerService.completeCurrentReminder();

    // Close popup immediately
    // if (popup && !popup.isDestroyed()) {

    //     popup.destroy();
    //     popup = null;

    // }

    // Tell pet window to hide popup
// if (pet && !pet.isDestroyed()) {

//     pet.webContents.send("hide-popup");

// }
// Close popup window
if (popup && !popup.isDestroyed()) {

    popup.close();

    popup = null;

}

    // Play complete animation
    if (pet && !pet.isDestroyed()) {

        pet.webContents.send("play-complete");

    }

    // Refresh dashboard
    if (dash && !dash.isDestroyed()) {

        dash.webContents.executeJavaScript(`

            if(typeof loadHistory==='function' &&
               document.getElementById('historyTableBody')){

                loadHistory();

            }

            if(typeof loadReminders==='function' &&
               document.getElementById('remindersContainer')){

                loadReminders();

            }

        `).catch(console.error);

    }

});

ipcMain.handle("get-reminder-progress", (event, reminderId) => {

    return historyService.getTodayProgressDetails(
        reminderId
    );

});


ipcMain.on("show-progress-popup", async () => {

    if (!global.lastProgress)
        return;

    if (progressPopup && !progressPopup.isDestroyed()) {

        progressPopup.close();

        progressPopup = null;

    }

    progressPopup = new BrowserWindow({

        width: 320,

        height: 180,

        frame: false,

        transparent: true,

        alwaysOnTop: true,

        skipTaskbar: true,

        resizable: false,

        movable: false,

        show: false,

        webPreferences: {

            nodeIntegration: true,

            contextIsolation: false

        }

    });

    progressPopup.setPosition(

        width - 340,

        Math.floor(height / 2 - 20)

    );

    progressPopup.webContents.once("did-finish-load", () => {

        console.log("Sending Progress:", global.lastProgress);

        progressPopup.webContents.send(

            "progress-data",

            global.lastProgress

        );

        progressPopup.show();

    });

    await progressPopup.loadFile(

        "pet/progressPopup.html"

    );

    setTimeout(() => {

        if (progressPopup && !progressPopup.isDestroyed()) {

            progressPopup.close();

            progressPopup = null;

        }

    }, 2000);

});


    // ==========================================
    // Pet Snooze
    // ==========================================

    ipcMain.on("pet-snooze", async () => {

        const reminder = schedulerService.getCurrentReminder();

schedulerService.snoozeCurrentReminder(
    reminder?.snooze_minutes || 10
);

// ==========================================
// Update Next Trigger
// ==========================================

if (reminder) {

    const next = new Date();

    next.setMinutes(
        next.getMinutes() +
        (reminder.snooze_minutes || 10)
    );

    const pad = n => String(n).padStart(2, "0");

    const nextTrigger =
        `${next.getFullYear()}-${
            pad(next.getMonth() + 1)}-${
            pad(next.getDate())} ${
            pad(next.getHours())}:${
            pad(next.getMinutes())}:${
            pad(next.getSeconds())}`;

    reminderService.updateNextTrigger(
        reminder.id,
        nextTrigger
    );

}

        if (reminder) {

            historyService.addHistory({

                reminderId: reminder.id,

                progress: 0,

                target: reminder.target_count || 1,

                status: "Snoozed"

            });

        }

        if (popup && !popup.isDestroyed()) {

    popup.webContents.send("show-snooze-message");

    setTimeout(() => {

        if (popup && !popup.isDestroyed()) {

            // popup.destroy();
            popup.close();
            popup = null;

        }

    }, 1800);

}

// if (pet && !pet.isDestroyed()) {

//     pet.webContents.send("show-snooze-message");

// }
// if (popup && !popup.isDestroyed()) {

//     popup.webContents.send("show-snooze-message");

// }

        if (pet && !pet.isDestroyed()) {

            pet.webContents.send("play-snooze");

        }

        // Refresh currently opened page

        if (dash && !dash.isDestroyed()) {

            dash.webContents.executeJavaScript(`

                if(typeof loadHistory === 'function' &&
                   document.getElementById('historyTableBody')){

                    loadHistory();

                }

                if(typeof loadReminders === 'function' &&
                   document.getElementById('remindersContainer')){

                    loadReminders();

                }

            `).catch(console.error);

        }

    });

    // ==========================================
    // History APIs
    // ==========================================

    ipcMain.handle("get-history", () => {

        return historyService.getRecentHistory();

    });

    ipcMain.handle("get-today-history", () => {

        return historyService.getTodayHistory();

    });
        // ==========================================
    // App Closing
    // ==========================================

    app.on("before-quit", () => {

        isQuiting = true;

        schedulerService.stop();

    });

    // ==========================================
    // Minimize To Tray
    // ==========================================

    dash.on("close", (event) => {

        if (!isQuiting) {

            event.preventDefault();

            dash.hide();

            if (process.platform === "win32" && tray) {

                tray.displayBalloon({

                    title: "Personal Life OS",

                    content: "Personal Life OS is still running in the system tray."

                });

            }

        }

    });

    // ==========================================
    // Restore From Tray
    // ==========================================

    app.on("activate", () => {

        if (dash && !dash.isDestroyed()) {

            dash.show();

            dash.focus();

        }

    });

    // ==========================================
    // Prevent App Exit
    // ==========================================

    app.on("window-all-closed", (event) => {

        event.preventDefault();

    });
    ipcMain.handle("delete-reminder", (event,id)=>{

    reminderService.deleteReminder(id);

    schedulerService.stop();

    schedulerService.start();

    if(dash && !dash.isDestroyed()){

        dash.focus();

    }

    return true;

});

ipcMain.handle("confirm-delete", async () => {

    const result = await dialog.showMessageBox(dash,{

        type:"warning",

        buttons:["Delete","Cancel"],

        defaultId:0,

        cancelId:1,

        title:"Delete Reminder",

        message:"Delete this reminder?"

    });

    return result.response === 0;

});


ipcMain.handle(

    "get-reminder",

    (event,id)=>{

        return reminderService.getReminder(id);

    }

);

ipcMain.handle(

    "update-reminder",

    (event, reminder) => {

        reminderService.updateReminder(reminder);

        schedulerService.stop();
        schedulerService.start();

        return true;

    }

);
});

