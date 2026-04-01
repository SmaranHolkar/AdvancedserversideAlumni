// Defines the API routes for user registration and authentication.
const userservice = require('../services/userservice')
const express = require('express')
const router = express.Router()

router.post('/create', async(req, res) =>{
    this.userservice = new userservice()
    const result = await this.userservice.create(req)
    res.json(result)
})
router.get('/retrieveAll', async(req, res) =>{
})
router.post('/retrieveByEmail', async(req, res) =>{
     this.userservice = new userservice()
    const result = await this.userservice.retrieveByEmail(req)
    res.json(result)
})
router.delete('/delete', async(req, res) =>{
})
router.put('/update', async(req, res) =>{
})
module.exports = router