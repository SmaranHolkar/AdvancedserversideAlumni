// Alumni Router - Handles all alumni-related API endpoints
// Includes routes for creating alumni profiles, authentication, profile management, and profile uploads

const express = require('express')
const router = express.Router()
const alumniservice = require('../services/alumniservice')
const jwtauthmiddleware = require('../middleware/jwtAuthMiddleware')

// Create new alumni profile
router.post('/create', async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.create(req)
    res.json(result)
})
router.post('/retrieveByEmail', async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.retrieveByEmail(req)
    if(!result.success){
        res.json('failed')
        return
    }
    console.log(result.data)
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
// Get Alumni of the Day - returns the currently featured alumni profile for the day
router.get('/aluminiOfTheDay', async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.getAlumniOfTheDay()
    res.json(result)
})                  
// Middleware for handling file uploads (e.g. profile images) using multer
const multer = require('multer')
const path = require('path')
// Configure multer storage settings to save uploaded files to the 'public' directory with unique filenames based on timestamps
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname))
    }
})

const upload = multer({ storage: storage })
// Routes for managing alumni profiles, including adding degrees, certifications, 
// licences, courses, employment history, LinkedIn URL, and profile images. 
// Also includes route for deleting profile entries and calculating profile completion status.
router.post('/profile/degrees', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.addDegree(req)
    res.json(result)
})

router.post('/profile/certifications', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.addCertification(req)
    res.json(result)
})

router.post('/profile/licences', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.addLicence(req)
    res.json(result)
})

router.post('/profile/courses', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.addCourse(req)
    res.json(result)
})

router.post('/profile/employment', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.addEmployment(req)
    res.json(result)
})

router.post('/profile/linkedin', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.updateLinkedIn(req)
    res.json(result)
})

router.post('/profile/image', jwtauthmiddleware, upload.single('image'), async (req,res)=>{
    this.service = new alumniservice()
    if (req.file) {
        req.body.imagePath = req.file.path
    }
    const result = await this.service.uploadImage(req)
    res.json(result)
})

router.delete('/profile/:type/:id', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.deleteProfileEntry(req)
    res.json(result)
})

router.get('/profile/completion', jwtauthmiddleware, async (req,res)=>{
    this.service = new alumniservice()
    const result = await this.service.getProfileCompletion(req)
    res.json(result)
})

// Analytics Export Route - Protected by API Key
const apiKeyAuthMiddleware = require('../middleware/apiKeyAuthMiddleware')
router.get('/analytics-export', apiKeyAuthMiddleware, async (req, res) => {
    this.service = new alumniservice()
    const result = await this.service.exportAnalyticsData()
    res.json(result)
})

module.exports = router