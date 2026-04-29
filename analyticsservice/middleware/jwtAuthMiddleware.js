// Middleware to authenticate JSON Web Tokens (JWT) for protected routes.
require('dotenv').config()
const JWT_SECRET = process.env.JWT_SECRET
const createResponse = require('../../shared-utils/response')
const bearerTokens = require('../../shared-utils/bearerTokens')
//validate jwt token
const validateJWT = async (req, res, next) =>{
    try{
        const token = req.cookies?.['jwt-token'] ||
            req.get('Authorization')?.replace('Bearer ', '')

        if(!token){
            return res.redirect('/ui/')
        }
        const decoded = await bearerTokens.verifyAccessToken(token, JWT_SECRET)
        if(!decoded){
            return res.redirect('/ui/')
        }
        req.user = decoded
        next()

    }catch(ex){
        return res.redirect('/ui/')
    }
}

module.exports = validateJWT