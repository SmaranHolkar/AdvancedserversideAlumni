// Configures and establishes the database connection for the analytics service.
const db = require('sqlite3')
//connect to database
const connection = new db.Database('./analytics.db', (err) =>{
    if(err){
        console.error(err)
    }
    else{
        console.log('Analytics DB connection Success')
    }
})

const createAnalyticsProfilesTable = () => {
    connection.run(`
        create table IF NOT EXISTS analytics_profiles(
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
                console.log("Table analytics_profiles successfully created")
            }
        }) 
}

//create tables
createAnalyticsProfilesTable()
module.exports = connection
