// Defines the API routes for generating and revoking API keys.
const apikeyservice = require('../services/apikeyservice')
const express = require('express')
const router = express.Router()

// Route for creating a new API key. Expects userId and application type in the request body.
router.post('/create', async(req, res) =>{
    this.service = new apikeyservice()
    const result = await this.service.create(req)
    res.json(result)
})
router.get('/retrieveAll', async(req, res) =>{
    this.service = new apikeyservice()
    const result = await this.service.pullKeys(req.query.userId)
    res.json(result)
})
router.post('/verify', async(req, res) => {
    this.service = new apikeyservice()
    const result = await this.service.getByKey(req.body.apiKey)
    res.json(result)
})

router.delete('/delete', async(req, res) =>{
    this.service = new apikeyservice()
    const result = await this.service.revokeKey(req.body.keyId || req.query.keyId)
    res.json(result)
})
router.post('/log', async(req, res) => {
    this.service = new apikeyservice()
    await this.service.logUsage(req.body.apiKey, req.body.endpoint)
    res.json({ success: true })
})
router.get('/usage', async(req, res) => {
    this.service = new apikeyservice()
    const result = await this.service.getUsageStats(req.query.userId)
    res.json(result)
})
router.put('/update', async(req, res) =>{
})
module.exports = router