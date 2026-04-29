// Configures and establishes the database connection for the authentication service.
const db = require('sqlite3')
const connection = new db.Database('./auth.db', (err) => {
    if (err) {
        console.error(err)
    }
    else {
        console.log('DB connection Success')
    }
})
//User Table
const createUserTable = () => {
    connection.run(`
        create table IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fn TEXT NOT NULL,
        sn TEXT NOT NULL,
        password TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        userType TEXT NOT NULL, 
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP )`
        , (err) => {
            if (err) {
                console.error(err)
            }
            else {
                console.log("Table Users Successfully created")
            }
        })
}
const createApiKeysTable = () => {
    connection.run(`
        CREATE TABLE IF NOT EXISTS api_keys(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            apiKey TEXT NOT NULL UNIQUE,
            userId INTEGER NOT NULL,
            keyType TEXT NOT NULL CHECK(keyType IN ('AR', 'WEB')),
            isActive INTEGER NOT NULL DEFAULT 1,
            createdDate DATETIME DEFAULT CURRENT_TIMESTAMP,
            endDate DATETIME,
            FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
        )`
        , (err) => {
            if (err) {
                console.error(err)
            }
            else {
                console.log("Table API Keys Successfully created")
            }
        })
}
const createApiUsageTable = () => {
    connection.run(`
        CREATE TABLE IF NOT EXISTS api_usage(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            apiKey TEXT NOT NULL,
            endpoint TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`
        , (err) => {
            if (err) console.error(err)
            else console.log("Table API Usage Successfully created")
        })
}
const createPasswordResetsTable = () => {
    connection.run(`
        CREATE TABLE IF NOT EXISTS password_resets(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            token TEXT NOT NULL,
            expiresAt DATETIME NOT NULL
        )`
        , (err) => {
            if (err) console.error(err)
            else console.log("Table Password Resets Successfully created")
        })
}


connection.serialize(() => {
    createUserTable();
    createApiKeysTable();
    createApiUsageTable();
    createPasswordResetsTable();
});
module.exports = connection
