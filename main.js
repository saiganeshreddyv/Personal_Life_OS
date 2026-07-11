// const { app, BrowserWindow, screen, ipcMain } = require("electron");
// const initializeDatabase = require("./database/init");
// const reminderService = require("./database/services/reminderService");
// let dash;
// let pet;
// let popup = null;
// const dashboardService =
// require("./database/services/dashboardService");

// const historyService =
// require("./database/services/historyService");

// const schedulerService = require("./database/services/schedulerService");


// app.whenReady().then(() => {
//     initializeDatabase();
//     const { width, height } = screen.getPrimaryDisplay().workAreaSize;

//     // ---------------- Dashboard ----------------
//     dash = new BrowserWindow({
//         width: 1000,
//         height: 1000,
//         webPreferences: {
//             nodeIntegration: true,
//             contextIsolation: false
//         }
//     });

//     dash.loadFile("dashboard/index.html");

//     // ---------------- Pet ----------------
//     pet = new BrowserWindow({
//         width,
//         height,
//         transparent: true,
//         frame: false,
//         alwaysOnTop: true,
//         skipTaskbar: true,
//         hasShadow: false,
//         resizable: false,
//         movable: false,
//         webPreferences: {
//             nodeIntegration: true,
//             contextIsolation: false
//         }
//     });

//     pet.loadFile("pet/pet.html");

//     // Pet is always click-through
//     pet.setIgnoreMouseEvents(true, { forward: true });

//     schedulerService.initialize(pet);

// schedulerService.start();

//     ipcMain.handle("save-reminder", (event, reminder) => {

//     reminderService.addReminder(reminder);

//     return true;

// });

// ipcMain.handle("get-reminders", () => {

//     const reminders = reminderService.getReminders();

//     console.log(reminders);

//     return reminders;

// });

// ipcMain.handle(

//     "get-dashboard",

//     () => {

//         return dashboardService
//             .getDashboardData();

//     }

// );

//     // ---------------- Trigger ----------------
//     ipcMain.on("trigger-pet", () => {
//         pet.webContents.send("start-anim");
//     });

//     // ---------------- Show Popup ----------------
//     ipcMain.on("show-popup", async () => {

//         // Destroy previous popup if any
//         if (popup && !popup.isDestroyed()) {
//             popup.destroy();
//             popup = null;
//         }

//         popup = new BrowserWindow({
//             width: 260,
//             height: 140,
//             frame: false,
//             transparent: true,
//             alwaysOnTop: true,
//             skipTaskbar: true,
//             resizable: false,
//             movable: false,
//             show: false,
//             webPreferences: {
//                 nodeIntegration: true,
//                 contextIsolation: false
//             }
//         });

//         await popup.loadFile("pet/popup.html");

//         popup.setPosition(
//             width - 330,
//             Math.floor(height / 2 + 70)
//         );

//         popup.show();

//         popup.on("closed", () => {
//             popup = null;
//         });

//     });

//     // ---------------- Completed ----------------
//     ipcMain.on("pet-complete", () => {

//         if (popup && !popup.isDestroyed()) {
//             popup.destroy();
//             popup = null;
//         }

//         pet.webContents.send("play-complete");

//     });

//     // ---------------- Snooze ----------------
//     ipcMain.on("pet-snooze", () => {

//         if (popup && !popup.isDestroyed()) {
//             popup.destroy();
//             popup = null;
//         }

//         pet.webContents.send("play-snooze");

//     });

//     ipcMain.handle(

//     "get-history",

//     () => {

//         return historyService.getRecentHistory();

//     }

// );

// ipcMain.handle(

//     "get-today-history",

//     () => {

//         return historyService.getTodayHistory();

//     }

// );

// // ---------------- Pause All ----------------

// ipcMain.handle("pause-all-reminders", () => {

//     reminderService.pauseAllReminders();

//     return true;

// });

// // ---------------- Resume All ----------------

// ipcMain.handle("resume-all-reminders", () => {

//     reminderService.resumeAllReminders();

//     return true;

// });

// // ---------------- Dashboard Refresh ----------------

// ipcMain.handle("refresh-dashboard", () => {

//     return dashboardService.getDashboardData();

// });

// ipcMain.handle("toggle-reminder", (event, id, enabled) => {

//     reminderService.toggleReminder(id, enabled);

// });

// });

const { app, BrowserWindow, screen, ipcMain } = require("electron");

const initializeDatabase = require("./database/init");

const reminderService = require("./database/services/reminderService");
const dashboardService = require("./database/services/dashboardService");
const historyService = require("./database/services/historyService");
const schedulerService = require("./database/services/schedulerService");

const path = require("path");
const { Tray, Menu, nativeImage } = require("electron");

let dash;
let pet;
let popup = null;

let tray = null;
let isQuiting = false;

app.whenReady().then(async () => {

    initializeDatabase();

    const { width, height } =
        screen.getPrimaryDisplay().workAreaSize;

    // ======================================
    // Dashboard Window
    // ======================================

    dash = new BrowserWindow({

        width: 1000,

        height: 1000,

        title: "Personal Life OS",

        webPreferences: {

            nodeIntegration: true,

            contextIsolation: false

        }

    });

    dash.loadFile("dashboard/index.html");
    const trayIcon = nativeImage.createFromPath(
    path.join(__dirname, "assets", "icon.png")
);

app.setLoginItemSettings({

    openAtLogin: true

});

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
    // ======================================
    // Desktop Pet
    // ======================================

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

    // ======================================
    // Scheduler
    // ======================================

    schedulerService.initialize(pet);

    schedulerService.start();

    // ======================================
    // Reminder APIs
    // ======================================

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

    ipcMain.handle("refresh-dashboard", () => {

        return dashboardService.getDashboardData();

    });

    ipcMain.handle("get-dashboard", () => {

        return dashboardService.getDashboardData();

    });

        // ======================================
    // Pet Animation
    // ======================================

    ipcMain.on("trigger-pet", () => {

        if (pet && !pet.isDestroyed()) {

            pet.webContents.send("start-anim");

        }

    });

ipcMain.on("show-popup", async () => {

    try {

        if (popup && !popup.isDestroyed()) {

            popup.close();

            popup = null;

        }

        popup = new BrowserWindow({

            width: 260,
            height: 140,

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

        await popup.loadFile("pet/popup.html");

        // Popup might have been destroyed while loading
        if (!popup || popup.isDestroyed()) {

            return;

        }

        popup.setPosition(

            width - 330,

            Math.floor(height / 2 + 70)

        );

        popup.show();

        popup.on("closed", () => {

            popup = null;

        });

    }

    catch (err) {

        console.error("Popup Error:", err);

    }

});

    // ======================================
    // Popup Actions
    // ======================================

    ipcMain.on("pet-complete", async () => {

    const reminder = schedulerService.getCurrentReminder();

    if (reminder) {

        historyService.addHistory({

            reminderId: reminder.id,
            progress: 1,
            target: reminder.target_count || 1,
            status: "Completed"

        });

    }

    if (popup && !popup.isDestroyed()) {

        popup.destroy();
        popup = null;

    }

    if (pet && !pet.isDestroyed()) {

        pet.webContents.send("play-complete");

    }

    // Refresh currently opened page
    if (dash && !dash.isDestroyed()) {

        dash.webContents.executeJavaScript(`

            if(typeof loadDashboard==='function' &&
               document.getElementById('greeting')){

                loadDashboard();

            }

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



    ipcMain.on("pet-snooze", async () => {

    const reminder = schedulerService.getCurrentReminder();

    if (reminder) {

        historyService.addHistory({

            reminderId: reminder.id,
            progress: 0,
            target: reminder.target_count || 1,
            status: "Snoozed"

        });

    }

    if (popup && !popup.isDestroyed()) {

        popup.destroy();
        popup = null;

    }

    if (pet && !pet.isDestroyed()) {

        pet.webContents.send("play-snooze");

    }

    // Refresh currently opened page
    if (dash && !dash.isDestroyed()) {

        dash.webContents.executeJavaScript(`

            if(typeof loadDashboard==='function' &&
               document.getElementById('greeting')){

                loadDashboard();

            }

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

    // ======================================
    // History APIs
    // ======================================

    ipcMain.handle("get-history", () => {

        return historyService.getRecentHistory();

    });

    ipcMain.handle("get-today-history", () => {

        return historyService.getTodayHistory();

    });

    // ======================================
    // App Closing
    // ======================================

    app.on("before-quit", () => {

    isQuiting = true;

    schedulerService.stop();

});

    dash.on("close", (event) => {

    if (!isQuiting) {

        event.preventDefault();

        dash.hide();

        if (process.platform === "win32") {

            tray.displayBalloon({

                title: "Personal Life OS",

                content: "Life OS is still running in the system tray."

            });

        }

    }

});

app.on("window-all-closed", (event) => {

    event.preventDefault();

});


app.on("activate", () => {

    if (dash) {

        dash.show();

    }

});


});