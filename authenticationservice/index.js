// Entry point for the Authentication microservice. Initializes Express and routes.
const express = require('express')
const app = express();  
require('dotenv').config()
const PORT  = process.env.PORT;
app.use(express.json())

// Security middleware
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')

app.use(helmet())
app.use(cors())
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
}))

const userrouter = require('./routes/userroute')
const apikeyrouter = require('./routes/apikeyroute')
const {arApiKeyMiddleware, webApiKeyMiddleware, genericAPIKeyMiddleware} = require('./middleware/apikeyvalidator')


app.use('/user', userrouter)
app.use('/apikey', apikeyrouter)

app.get('/keyTestRoute1', arApiKeyMiddleware,async (req, res) =>{
    res.send("The Route is successfully for AR applications")
})

app.get('/keyTestRoute2', webApiKeyMiddleware,async (req, res) =>{
    res.send("The Route is successfully for Web applications")
})


app.listen(PORT, (err)=>{ // Tells Express which port to Listen on 
    if(err){
        console.error(err)
    }else{
        console.log(`Successfully connected to port ${PORT}`)
    }

})









