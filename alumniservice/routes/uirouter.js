// Defines the routes that serve the HTML frontend pages.
const express = require('express')
const router = express.Router()
const path = require('path')//Makes it easy to find the path to items in our dir
const jwtauthmiddleware = require('../middleware/jwtAuthMiddleware')
// UI Router - Handles routes for serving HTML pages for the user interface, including login, registration, dashboard, and profile pages.
//  Uses JWT authentication middleware to protect certain routes.
router.get('/', async (req,res)=>{
    res.sendFile(path.join(__dirname, '..', 'public', 'login.html'))
})
router.get('/register', async (req,res)=>{
    res.sendFile(path.join(__dirname, '..', 'public', 'register.html'))
})
router.get('/dashboard', jwtauthmiddleware, async (req,res)=>{
    res.sendFile(path.join(__dirname, '..', 'public', 'dashboard.html'))
})
router.get('/profile', jwtauthmiddleware, async (req,res)=>{
    res.sendFile(path.join(__dirname, '..', 'public', 'profile.html'))
})
module.exports = router