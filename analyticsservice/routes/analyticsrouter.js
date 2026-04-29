// Analytics Router - Handles all analytics profile registration, login, and data retrieval endpoints
// Includes routes for authentication, fetching alumni analytics data, and featured analyst

const express = require('express')
const router = express.Router()
const analyticsservice = require('../services/analyticsservice')
const jwtAuthMiddleware = require('../middleware/jwtAuthMiddleware')
const createResponse = require('../../shared-utils/response')
const { body, validationResult } = require('express-validator')

// Password complexity check — 8+ chars, uppercase, number, and special character
const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/

// express-validator rules for registration input
const registerValidation = [
    body('fn').trim().notEmpty().withMessage('First name is required'),
    body('sn').trim().notEmpty().withMessage('Last name is required'),
    body('email').trim().isEmail().withMessage('Please enter a valid email address'),
    body('password')
        .trim()
        .notEmpty().withMessage('Password is required')
        .matches(passwordRegex).withMessage('Password must be 8+ characters with an uppercase letter, number, and special character')
]

// express-validator rules for login input
const loginValidation = [
    body('email').trim().isEmail().withMessage('Please enter a valid email address'),
    body('password').trim().notEmpty().withMessage('Password is required')
]

// Register a new analytics user
router.post('/register', registerValidation, async (req,res)=>{
    const errors = validationResult(req)
    if(!errors.isEmpty()){
        return res.json(createResponse(false, null, null, errors.array()[0].msg))
    }
    this.service = new analyticsservice()
    const result = await this.service.registerAnalyticsUser(req)
    res.json(result)
})

// Login route — validates credentials and sets JWT + refresh cookies on success
router.post('/login', loginValidation, async (req,res)=>{
    const errors = validationResult(req)
    if(!errors.isEmpty()){
        return res.json(createResponse(false, null, null, errors.array()[0].msg))
    }
    const { email, password } = req.body
    this.service = new analyticsservice()
    const result = await this.service.loginAnalyticsUser(req)
    if(!result.success){
        res.json(result)
        return
    }
    res.cookie('jwt-token', result.data.accessToken, {
        httpOnly: true,
        secure : false,
        sameSite: 'strict',
        maxAge: 24*60*60*1000
    })
    res.cookie('refresh-token', result.data.refreshToken, {
        httpOnly: true,
        secure : false,
        sameSite: 'strict',
        maxAge: 7*24*60*60*1000
    })
    res.redirect('/ui/dashboard')
})

// Get featured analyst profile
router.get('/featured', async (req,res)=>{
    this.service = new analyticsservice()
    const result = await this.service.getFeaturedAnalyst(req)
    res.json(result)
})

// Get aggregated alumni analytics data — requires valid JWT session
router.get('/data', jwtAuthMiddleware, async (req,res)=>{
    this.service = new analyticsservice()
    const result = await this.service.getAnalyticsData()
    res.json(result)
})

// Logout route — clears JWT cookies and redirects to login
router.get('/logout', async (req,res)=>{
    res.clearCookie('jwt-token')
    res.clearCookie('refresh-token')
    res.redirect('/ui/')
})

module.exports = router