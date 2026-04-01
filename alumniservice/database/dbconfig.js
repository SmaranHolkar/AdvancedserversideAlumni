// Configures and establishes the database connection for the alumni service.
const db = require('sqlite3')
//connect to database
const connection = new db.Database('./alumni.db', (err) =>{
    if(err){
        console.error(err)
    }
    else{
        console.log('Alumni DB connection Success')
    }
})
//Alumni Table
const createAlumniTable = () =>{
    connection.run(`
        create table IF NOT EXISTS alumni(
        id INTEGER,
        profilePic TEXT NOT NULL,
        linkedinUrl TEXT NOT NULL,
        thisMonthappearanceCount INTEGER NOT NULL DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP )`
        , (err) =>{
            if(err){
                console.error(err)
            }
            else{
                console.log("Table Alumni Successfully created")
            }
        }) 
}
//Bids Table
const createbidsTable = () => {
    connection.run(`
        CREATE TABLE IF NOT EXISTS bids(
            id INTEGER PRIMARY KEY,
            alumniID INTEGER NOT NULL,
            amount REAL NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (alumniID) REFERENCES alumni(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) {
            console.error(err);
        } else {
            console.log("Table Bids Successfully created");
        }
    });
}
//Profile Tables
const createProfileTables = () => {
    connection.run(`
        CREATE TABLE IF NOT EXISTS degrees (
            id INTEGER PRIMARY KEY, 
            alumniID INTEGER, 
            degreeName TEXT, 
            institutionUrl TEXT, 
            completionDate TEXT, 
            FOREIGN KEY (alumniID) REFERENCES alumni(id)
        )
    `);

    connection.run(`
        CREATE TABLE IF NOT EXISTS certifications (
            id INTEGER PRIMARY KEY, 
            alumniID INTEGER, 
            certName TEXT, 
            certUrl TEXT, 
            completionDate TEXT, 
            FOREIGN KEY (alumniID) REFERENCES alumni(id)
        )
    `);

    connection.run(`
        CREATE TABLE IF NOT EXISTS licences (
            id INTEGER PRIMARY KEY, 
            alumniID INTEGER, 
            licenceName TEXT, 
            licenceUrl TEXT, 
            completionDate TEXT, 
            FOREIGN KEY (alumniID) REFERENCES alumni(id)
        )
    `);

    connection.run(`
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY, 
            alumniID INTEGER, 
            courseName TEXT, 
            courseUrl TEXT, 
            completionDate TEXT, 
            FOREIGN KEY (alumniID) REFERENCES alumni(id)
        )
    `);

    connection.run(`
        CREATE TABLE IF NOT EXISTS employment (
            id INTEGER PRIMARY KEY, 
            alumniID INTEGER, 
            companyName TEXT, 
            role TEXT, 
            startDate TEXT, 
            endDate TEXT, 
            FOREIGN KEY (alumniID) REFERENCES alumni(id)
        )
    `);

    connection.run(`
        CREATE TABLE IF NOT EXISTS alumni_of_the_day (
            alumniID INTEGER, 
            date TEXT
        )
    `);
}
//create tables
createAlumniTable()
createbidsTable()
createProfileTables()
module.exports = connection
