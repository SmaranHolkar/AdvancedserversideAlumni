// Data Access Object (DAO) for handling bidding logic and database operations.
const connection = require('../database/dbconfig')
const createResponse = require('../../shared-utils/response')

class biddao{
    constructor(){
    }
    //get appearance count of alumni
    async getAppearanceCount(alumniID) {
        return new Promise((resolve, reject) => {
            connection.get(`SELECT thisMonthappearanceCount FROM alumni WHERE id = ?`, [alumniID], (err, row) => {
                if (err) resolve(createResponse(false, null, null, err.message));
                else resolve(createResponse(true, row ? row.thisMonthappearanceCount : 0));
            });
        });
    }
    //get highest bid for user today
    async getHighestBidForUserToday(alumniID) {
        return new Promise((resolve, reject) => {
            connection.get(`SELECT amount FROM bids WHERE alumniID = ? AND date(createdAt) = date('now') ORDER BY amount DESC LIMIT 1`, [alumniID], (err, row) => {
                if (err) resolve(createResponse(false, null, null, err.message));
                else resolve(createResponse(true, row ? row.amount : 0));
            });
        });
    }
    //get highest bid today 
    async getHighestBidToday() {
        return new Promise((resolve, reject) => {
            connection.get(`SELECT amount FROM bids WHERE date(createdAt) = date('now') ORDER BY amount DESC LIMIT 1`, [], (err, row) => {
                if (err) resolve(0);
                else resolve(row ? row.amount : 0);
            });
        });
    }
    //create bid
    create(alumniID, amount){
        return new Promise((resolve, reject) =>{
            const query = `insert into bids (alumniID, amount) values (?,?)`
            connection.run(query, [alumniID, amount], function(err){
                if(err){
                    return resolve(createResponse(false, null, null, err.message))
                }
                resolve(createResponse(true, 'Bid has been recorded'))
            })
        })
    }
    retrieveByID(id){

    }
    //cancel bid for today
    async cancelBid(alumniID) {
        return new Promise((resolve, reject) => {
            const query = `DELETE FROM bids WHERE alumniID = ? AND date(createdAt) = date('now')`;
            connection.run(query, [alumniID], function(err) {
                if (err) return resolve(createResponse(false, null, null, err.message));
                if (this.changes === 0) return resolve(createResponse(false, null, null, "No active bid to cancel today."));
                resolve(createResponse(true, null, null, "Bid successfully cancelled."));
            });
        });
    }
    //get bidding history for current month
    async getBidHistory(alumniID) {
        return new Promise((resolve, reject) => {
            const query = `SELECT amount, createdAt FROM bids WHERE alumniID = ? ORDER BY createdAt DESC LIMIT 30`;
            connection.all(query, [alumniID], (err, rows) => {
                if (err) return resolve(createResponse(false, null, null, err.message));
                resolve(createResponse(true, rows));
            });
        });
    }
}
module.exports = biddao