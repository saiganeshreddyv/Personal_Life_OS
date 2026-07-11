const createTables = require("./schema");

function initializeDatabase() {

    console.log("Initializing database...");

    createTables();

    console.log("Database initialized successfully.");

}

module.exports = initializeDatabase;