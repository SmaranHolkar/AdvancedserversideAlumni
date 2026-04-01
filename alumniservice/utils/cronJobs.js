// Sets up scheduled tasks (cron jobs), such as choosing the Alumni of the Day.
const cron = require('node-cron');
const connection = require('../database/dbconfig');

const startJobs = () => {
    // Run at midnight every day
    cron.schedule('0 0 * * *', () => {
        console.log('Running automated midnight winner selection...');
        
        // 1. Find the highest bid for the previous day
        connection.get(`SELECT alumniID, amount FROM bids WHERE date(createdAt) = date('now', '-1 day') ORDER BY amount DESC LIMIT 1`, [], (err, row) => {
            if (err) return console.error(err);
            if (row) {
                const winnerID = row.alumniID;
                const dateStr = new Date().toISOString().split('T')[0];
                
                // 2. Mark as Alumni of the Day for TODAY
                connection.run(`INSERT INTO alumni_of_the_day (alumniID, date) VALUES (?, ?)`, [winnerID, dateStr]);
                
                // 3. Increment their monthly appearance count
                connection.run(`UPDATE alumni SET thisMonthappearanceCount = thisMonthappearanceCount + 1 WHERE id = ?`, [winnerID]);
                
                console.log(`Winning alumni selected: ${winnerID} with bid ${row.amount}`);
            } else {
                console.log('No bids found for yesterday.');
            }
        });
    });

    // Run on the 1st of every month at midnight to reset appearance counts
    cron.schedule('0 0 1 * *', () => {
        console.log('Running automated monthly limit reset...');
        connection.run(`UPDATE alumni SET thisMonthappearanceCount = 0`, [], function(err) {
            if (err) console.error(err);
            else console.log(`Reset appearance counts for all alumni.`);
        });
    });
};

module.exports = { startJobs };
