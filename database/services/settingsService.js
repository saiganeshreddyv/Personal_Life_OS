const db = require("../database");

function saveSetting(key, value) {

    db.prepare(`
        INSERT INTO settings(key,value)
        VALUES(?,?)
        ON CONFLICT(key)
        DO UPDATE SET value=excluded.value
    `).run(key, value);

}

function getSetting(key) {

    const row = db.prepare(`
        SELECT value
        FROM settings
        WHERE key=?
    `).get(key);

    return row ? row.value : "";

}

function savePetVideos(videos) {

    console.log("settingsService:", videos);

    if(videos.walk)
        saveSetting("walk_video", videos.walk);

    if(videos.complete)
        saveSetting("complete_video", videos.complete);

    if(videos.snooze)
        saveSetting("snooze_video", videos.snooze);

}

function getPetVideos() {

    return {

        walk: getSetting("walk_video"),

        complete: getSetting("complete_video"),

        snooze: getSetting("snooze_video")

    };

}

module.exports = {

    savePetVideos,

    getPetVideos

};