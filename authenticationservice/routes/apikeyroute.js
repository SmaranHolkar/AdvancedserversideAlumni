// Defines the API routes for generating and revoking API keys.
const apikeyservice = require('../services/apikeyservice')
const express = require('express')
const router = express.Router()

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
router.get('/retrieveById', async(req, res) =>{
    // Provided but maybe unnecessary for basic spec
})
router.delete('/delete', async(req, res) =>{
    this.service = new apikeyservice()
    const result = await this.service.revokeKey(req.body.keyId || req.query.keyId)
    res.json(result)
})
router.get('/usage', async(req, res) => {
    this.service = new apikeyservice()
    const result = await this.service.getUsageStats(req.query.userId)
    res.json(result)
})
router.put('/update', async(req, res) =>{
})
module.exports = router