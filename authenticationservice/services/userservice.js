// Service layer containing business logic for user authentication/registration.
require('dotenv').config()
const userdao = require('../daos/userdao')
const createResponse = require('../../shared-utils/response')
const bcryptutility = require('../utils/bcryptutility')
const hash = require('../../shared-utils/hashServiceID')



class userservice{
    
    constructor(){
        this.ud = new userdao()
        
    }

    async create(req){
        const serviceID = await hash(process.env.AUTH_SERVICE_ID)
        const fn = req.body.fn
        const sn = req.body.sn
        const password = req.body.password
        const email = req.body.email
        

        //Check for blanks
        if(!fn || !sn || !password || !email){
            return createResponse(false, null, serviceID, "Please Fill in all fields")
        }
        if(fn.trim() === '' || 
        sn.trim() === '' ||
        email.trim() === '' || 
        password.trim() === ''){
            return createResponse(false, null, serviceID, "Please Fill in all fields") 
        }
        if(password.length < 8){
            return createResponse(false, null, serviceID, "Password should be eight ot more characters long")
        }
        req.body.password = await bcryptutility.encrypt(password)
        const result = await this.ud.create(req)
        if(!result.success) return createResponse(false, null, serviceID, result.message)
        //Some checks and balances apply business logic
        return createResponse(true, result.data, serviceID)
    }
    async retrieveByEmail(req){
        const serviceID = await hash(process.env.AUTH_SERVICE_ID)
        const password = req.body.password
        const email = req.body.email

        if(email.trim() === '' || password.trim() ==='')        {
            return createResponse(false, null, serviceID,"Please Fill in all fields") 
        }

        const result = await this.ud.retrieveByEmail(email)

        if(!result.success){
            return createResponse(false, null, serviceID, "No such user") 
        }

        const isPWMatch = await bcryptutility.verify(password, result.data.password)
        if(!isPWMatch){
            return createResponse(false, null, serviceID, "Credentials don't match") 
        }
        const user = {
            id: result.data.id,
            email : result.data.email,
            userType: result.data.userType
        }
        return createResponse(true, user, serviceID, null)

    }
    async requestPasswordReset(req) {
        const serviceID = await hash(process.env.AUTH_SERVICE_ID)
        const email = req.body.email
        if (!email) return createResponse(false, null, serviceID, "Email is required");

        const userResult = await this.ud.retrieveByEmail(email);
        if (!userResult.success) return createResponse(false, null, serviceID, "No user found with that email");

        const bearerTokens = require('../../shared-utils/bearerTokens')
        const token = await bearerTokens.generateResetToken(email);
        const dbResult = await this.ud.savePasswordResetToken(email, token);
        if(!dbResult.success) return createResponse(false, null, serviceID, dbResult.message);
        
        // In a real application, you would send an email here with the token link.
        console.log(`[Email Mock] Password reset link for ${email}: /reset?token=${token}`);
        
        return createResponse(true, { message: "Password reset token generated and email 'sent'" }, serviceID);
    }

    async resetPassword(req) {
        const serviceID = await hash(process.env.AUTH_SERVICE_ID)
        const { token, newPassword } = req.body;
        
        if (!token || !newPassword) return createResponse(false, null, serviceID, "Token and new password are required");
        if (newPassword.length < 8) return createResponse(false, null, serviceID, "Password must be at least 8 characters");

        const bearerTokens = require('../../shared-utils/bearerTokens')
        const verifiedToken = bearerTokens.verifyResetToken(token)
        if (!verifiedToken) return createResponse(false, null, serviceID, "Invalid or expired JWT token");

        const tokenResult = await this.ud.getPasswordResetToken(token);
        if (!tokenResult.success) return createResponse(false, null, serviceID, tokenResult.message);

        const email = tokenResult.data.email;
        const hashedPw = await bcryptutility.encrypt(newPassword);

        const updateResult = await this.ud.updatePassword(email, hashedPw);
        if (!updateResult.success) return createResponse(false, null, serviceID, updateResult.message);

        // Optionally delete the token from the DB here or let it expire
        return createResponse(true, { message: "Password updated successfully" }, serviceID);
    }

    async retrieveAll(req){
    }
    
    async update(req){
    }
    async delete(req){
    }
}
module.exports = userservice