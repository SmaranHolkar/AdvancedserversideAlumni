// Service layer containing business logic for processing bids.

// Import the Bid Data Access Object for database operations
const biddao = require('../daos/biddao')
// Import response utility for standardized API responses
const createResponse = require('../../shared-utils/response')

/**
 * Service class for handling bidding-related business logic.
 * Acts as an intermediary between routes/controllers and the data access layer.
 */
class bidservice{
    /**
     * Initialize the service with a new instance of the bid DAO.
     */
    constructor(){
        this.dao = new biddao()
    }
    /**
     * Place a new bid for the "Alumni of the Day" feature.
     * Enforces bid rules: numeric, minimum value, monthly limit, and increase-only.

     */
    async create(req){
        const bidamount = parseFloat(req.body.bidamount);
        // Validate bid is a number
        if (isNaN(bidamount)) return createResponse(false, null, null, 'Not a number');
        // Enforce minimum bid amount
        if (bidamount < 1) return createResponse(false, null, null, 'Amount is less than 1');

        const alumniID = req.user.id;

        // Enforce monthly feature limit
        const limitRes = await this.dao.getAppearanceCount(alumniID);
        if (limitRes.data >= 3) {
            return createResponse(false, null, null, 'Monthly limit of 3 features reached');
        }

        // Enforce increase-only bid rule
        const highestbidforeuser = await this.dao.getHighestBidForUserToday(alumniID)
        if(highestbidforeuser && Number(bidamount) <= Number(highestbidforeuser.amount)){
            return createResponse(false, null, null, `Your bid must be strictly greater than your previous bid of £${highestbidforeuser.amount}.`)
        }

        // Insert the new bid
        const insertRes = await this.dao.create(alumniID, bidamount);
        if (!insertRes.success) return insertRes;

        // Check if this bid is currently winning
        const highestBid = await this.dao.getHighestBidToday();
        const isWinning = bidamount >= highestBid;
        const statusMsg = 'Bid recorded. You are currently ' + (isWinning ? 'WINNING' : 'LOSING');

        return createResponse(true, { isWinning }, null, statusMsg);
    }
    /**
     * Cancel the current user's bid for today.
  
     */
    async cancel(req) {
        const alumniID = req.user.id;
        return await this.dao.cancelBid(alumniID);
    }
    /**
     * Get the current user's bidding status and history.

     */
    async getStatus(req) {
        const alumniID = req.user.id;
        const limitRes = await this.dao.getAppearanceCount(alumniID);
        const historyRes = await this.dao.getBidHistory(alumniID);
        
        return createResponse(true, {
            featuresUsed: limitRes.data !== null && limitRes.data !== undefined ? limitRes.data : 0,
            history: historyRes.success ? historyRes.data : []
        });
    }
    /**
     * Placeholder for retrieving a bid by ID (not implemented).

     */
    async retrieveByID(id){
        // Not implemented
    }
}

// Export the bid service class for use in routes/controllers
module.exports = bidservice