// Service layer containing business logic for analytics profile operations.
const analyticsDao = require('../daos/analyticsdao')
const { loginAccount, registerAccount } = require('./authServiceClient')
const bearerTokens = require('../../shared-utils/bearerTokens')
const createResponse = require('../../shared-utils/response')
// express-validator's bundled validator.js used for robust email format validation
// Password complexity check — 8+ chars, uppercase, number, and special character
const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/

class analyticsService {
    constructor(){
        this.analyticsDao = new analyticsDao()
    }

    async registerAnalyticsUser(req){
        const fn = req.body.fn
        const sn = req.body.sn
        const email = req.body.email
        const password = req.body.password

        if(!fn || !sn || !email || !password){
            return createResponse(false, null, null, 'Please Fill in all fields')
        }

        if(fn.trim() === '' || sn.trim() === '' || email.trim() === '' || password.trim() === ''){
            return createResponse(false, null, null, 'Please Fill in all fields')
        }

        // Use express-validator to verify the email is a valid format
        if(!require('validator').isEmail(email)){
            return createResponse(false, null, null, 'Please enter a valid email address')
        }

        // Enforce password complexity before sending to auth service
        if(!passwordRegex.test(password)){
            return createResponse(false, null, null, 'Password must be 8+ characters with an uppercase letter, number, and special character')
        }

        const result = await registerAccount(req)
        if(!result.success) return result

        const createProfileResult = await this.analyticsDao.createProfileRecord(result.data.id)
        if(!createProfileResult.success) return createProfileResult

        return createResponse(true, createProfileResult.data, result.serviceID, null)
    }

    async loginAnalyticsUser(req){
        const email = req.body.email
        const password = req.body.password

        if(!email || !password){
            return createResponse(false, null, null, 'Please Fill in all fields')
        }

        if(email.trim() === '' || password.trim() === ''){
            return createResponse(false, null, null, 'Please Fill in all fields')
        }

        // Use express-validator to verify the email is a valid format
        if(!require('validator').isEmail(email)){
            return createResponse(false, null, null, 'Please enter a valid email address')
        }

        const result = await loginAccount(req)
        if(!result.success) return result

        const tokens = await bearerTokens.generateToken(result.data)
        return createResponse(true, tokens, result.serviceID, null)
    }

    async getFeaturedAnalyst(req) {
        return await this.analyticsDao.getFeaturedProfile()
    }

    async getAnalyticsData() {
        const { fetchAnalyticsData } = require('./alumniServiceClient')
        return await fetchAnalyticsData()
    }
}

module.exports = analyticsService