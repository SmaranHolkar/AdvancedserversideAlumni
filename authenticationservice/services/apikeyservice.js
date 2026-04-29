// Service layer containing business logic for API key management.
const apikeydao = require('../daos/apikeydao')
// Import response utility for standardized API responses


// Service class for handling API key-related business logic.
// Acts as an intermediary between routes/controllers and the data access layer.
class apikeyservice{
    constructor(){
        this.dao = new apikeydao()
    }
    async create(req){
        //Probably first get API keys and count them for this user
        return await this.dao.create(req)
    }
    async getByKey(key)
    {
        return await this.dao.getByKey(key)
    }
    async pullKeys(userId) {
        return await this.dao.pullKeys(userId);
    }
    async revokeKey(keyId) {
        return await this.dao.revokeKey(keyId);
    }
    async logUsage(apiKey, endpoint) {
        await this.dao.logUsage(apiKey, endpoint);
    }
    async getUsageStats(userId) {
        return await this.dao.getUsageStats(userId);
    }
}
module.exports = apikeyservice