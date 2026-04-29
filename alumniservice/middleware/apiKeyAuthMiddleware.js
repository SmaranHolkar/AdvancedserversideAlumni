// Middleware to authenticate API keys for protected routes (e.g. analytics export).
const createResponse = require('../../shared-utils/response')
const authServiceClient = require('../services/authServiceClient')

const validateApiKey = async (req, res, next) => {
    try {
        const apiKey = req.get('x-api-key')

        if(!apiKey){
            return res.status(401).json(createResponse(false, null, null, 'No API Key provided'))
        }

        const result = await authServiceClient.verifyApiKey(apiKey)
        if(!result.success || !result.data) {
            return res.status(403).json(createResponse(false, null, null, 'Invalid or expired API Key'))
        }

        // Optional: Scoping check. Analytics should ideally use 'WEB' type or specific scopes.
        const keyData = result.data
        if (keyData.keyType !== 'WEB') {
            return res.status(403).json(createResponse(false, null, null, 'Insufficient permissions for this endpoint'))
        }

        req.apiKey = keyData.apiKey
        req.user = { id: keyData.userId }
        
        // Log API Usage concurrently
        authServiceClient.logApiKeyUsage(keyData.apiKey, req.originalUrl || req.url);

        next()

    } catch (ex) {
        return res.status(500).json(createResponse(false, null, null, 'Internal server error during key validation'))
    }
}

module.exports = validateApiKey
