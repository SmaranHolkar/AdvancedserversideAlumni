// Defines the API routes for placing and managing bids.
const express = require('express')
const router = express.Router()
const bidservice = require('../services/bidservice')
const jwtAuthMiddleware = require('../middleware/jwtAuthMiddleware')
//make a bid
router.post('/makebid', jwtAuthMiddleware, async (req, res) =>{
    const service = new bidservice()
    console.log(1)
    const result = await service.create(req)
    res.json(result)
})
//cancel a bid
router.delete('/cancel', jwtAuthMiddleware, async (req, res) => {
    const service = new bidservice();
    const result = await service.cancel(req);
    res.json(result);
});
//get bid status
router.get('/status', jwtAuthMiddleware, async (req, res) => {
    const service = new bidservice();
    const result = await service.getStatus(req);
    res.json(result);
});

module.exports = router