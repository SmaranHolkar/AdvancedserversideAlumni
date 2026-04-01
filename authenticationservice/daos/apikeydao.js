// Data Access Object (DAO) for managing API Keys.
// Responsible for database operations related to creating, retrieving, and revoking API keys, as well as logging usage.
const crypto = require('crypto')
const createResponse = require ('../../shared-utils/response')
const connection = require('../database/dbconfig')
class apikeydao{
    constructor(){}

    async create(req){
        const apikey = await crypto.randomBytes(32).toString('hex')
        return new Promise((resolve, reject) =>{
            const query = `INSERT INTO api_keys 
            (userId, apiKey, keyType, endDate) 
            VALUES (?, ?, ?, datetime('now', '+1 month'))`//Expires in one month

            connection.run(query, [1, apikey, req.body.keyType], function(err){
                if(err){
                    return resolve(createResponse(false, null, null, err))
                }
                if(this.changes ===0){
                    return resolve(createResponse(false, null, null, "Failed to create key"))
                }
                resolve(createResponse(true, apikey))
            })
        })
    }
    async getByKey(key){
        return new Promise((resolve, reject) =>{
            const query = `SELECT * FROM api_keys 
            WHERE apiKey = ? 
            AND isActive = 1 
            AND (endDate IS NULL OR endDate > datetime('now'))`
            connection.get(query, [key], (err, rows) =>{
                if(err){
                    return resolve(createResponse(false, null, null,err))
                }
                if(!rows){
                    return resolve(createResponse(false, null, null, "Invalid Key"))
                }
                return resolve(createResponse(true, rows))
            })
        })
    }
    async pullKeys(userId) {
        return new Promise((resolve, reject) => {
            connection.all(`SELECT id, apiKey, keyType, isActive, createdDate, endDate FROM api_keys WHERE userId = ?`, [userId], (err, rows) => {
                if (err) resolve(createResponse(false, null, null, err.message));
                else resolve(createResponse(true, rows));
            });
        });
    }

    async revokeKey(keyId) {
        return new Promise((resolve, reject) => {
            connection.run(`UPDATE api_keys SET isActive = 0 WHERE id = ?`, [keyId], function(err) {
                if (err) resolve(createResponse(false, null, null, err.message));
                else resolve(createResponse(true, null, null, "Key revoked successfully"));
            });
        });
    }

    async logUsage(apiKey, endpoint) {
        return new Promise((resolve, reject) => {
            connection.run(`INSERT INTO api_usage (apiKey, endpoint) VALUES (?, ?)`, [apiKey, endpoint], (err) => {
                resolve();
            });
        });
    }

    async getUsageStats(userId) {
        return new Promise((resolve, reject) => {
            connection.all(`
                SELECT u.endpoint, count(*) as count, max(u.timestamp) as lastUsed 
                FROM api_usage u 
                JOIN api_keys k ON u.apiKey = k.apiKey 
                WHERE k.userId = ? 
                GROUP BY u.endpoint`, [userId], (err, rows) => {
                if (err) resolve(createResponse(false, null, null, err.message));
                else resolve(createResponse(true, rows));
            });
        });
    }
}
module.exports = apikeydao