// Entry point for the Alumni microservice. Initializes Express, routes, and middleware.
require('dotenv').config()
const express = require('express')
const app = express()
const PORT = process.env.PORT
app.use(express.json())

// Security middleware
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')

app.use(helmet({
    contentSecurityPolicy: false,
}))
app.use(cors())

app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
}))
// Import routes and services
const alumnirouter = require('./routes/alumnirouter')
const uirouter = require('./routes/uirouter')
const bidrouter = require('./routes/bidrouter')
const cookieParser = require('cookie-parser')

// Start the Express server and set up routes for alumni profiles, UI, bidding, and API documentation. Also starts scheduled cron jobs for background tasks.
app.use(express.static('public'))
app.use(cookieParser())
app.use('/alumni', alumnirouter)
app.use('/ui', uirouter)
app.use('/bid', bidrouter)
// Swagger documentation route
const swaggerDocs = require('./routes/swagger')
app.use('/api-docs', swaggerDocs.serve, swaggerDocs.setup)

const { startJobs } = require('./utils/cronJobs');
startJobs();

app.get('/', (req, res) => {
    res.redirect('/ui/');
});

app.listen(PORT, (err)=>{
    if(err){
        console.error(err)
    }else{
        console.log(`Alumni Service Listening on PORT ${PORT}`)
    }
})

