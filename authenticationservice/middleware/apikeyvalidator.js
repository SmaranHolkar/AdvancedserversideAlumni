// Middleware to validate incoming API keys for inter-service communication.
const apikeyservice = require('../services/apikeyservice')
const createResponse = require('../../shared-utils/response')

const apikeyvalidate = (requiredScope) => {
    return async (req, res, next) => {

        const referer = req.get('referer') || req.get('origin')
        const isLocalPage = referer && referer.includes(req.get('host'))

        if(isLocalPage){
            return next()
        }

    const apikey = req.header('x-api-key')

    if(!apikey){
        return res.status(401).json(createResponse(false, null, 'Please Include API Key'))
    }
     const service = new apikeyservice()
     try{
        const result = await service.getByKey(apikey)
        {
            if(!result.success){
                return res.status(403).json(result)
            }
            if(result.data.keyType !== requiredScope){
                return res.status(403).json(createResponse(false, null, `This endpoint requires a ${requiredScope} API key`))
            }
            req.key = result.data;
            service.logUsage(apikey, req.originalUrl);
            next();
        }
     }catch(ex){}
    }
}
const arApiKeyMiddleware = apikeyvalidate('AR')
const webApiKeyMiddleware = apikeyvalidate('WEB')
const genericAPIKeyMiddleware = apikeyvalidate
module.exports = {
    arApiKeyMiddleware,
    webApiKeyMiddleware,
    genericAPIKeyMiddleware
}