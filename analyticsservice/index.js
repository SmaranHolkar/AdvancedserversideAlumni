// Entry point for the Analytics microservice. Initializes Express, routes, and middleware.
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
// Restrict CORS to known local microservice origins — prevents unrelated origins from calling our endpoints
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:5001'],
    credentials: true
}))

app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
}))
// Import routes and services
const analyticsrouter = require('./routes/analyticsrouter')
const uirouter = require('./routes/uirouter')
const cookieParser = require('cookie-parser')

// Start the Express server and set up routes for analytics profiles, UI, insights, and API documentation.
app.use(express.static('public'))
app.use(cookieParser())
app.use('/analytics', analyticsrouter)
app.use('/ui', uirouter)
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
        console.log(`Analytics Service Listening on PORT ${PORT}`)
    }
})

// Global Express error handler — catches any unhandled route errors (e.g. expired JWT)
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message)
    res.redirect('/ui/')
})

// Prevent expired JWT or other async errors from crashing the process
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason)
})
