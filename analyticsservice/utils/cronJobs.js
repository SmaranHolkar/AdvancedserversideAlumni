// Sets up scheduled tasks (cron jobs) for the analytics service.
const cron = require('node-cron');

const startJobs = () => {
    // Run at midnight every day - placeholder for future scheduled analytics tasks
    cron.schedule('0 0 * * *', () => {
        console.log('Running scheduled analytics tasks...');
    });
};

module.exports = { startJobs };

