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
    async retrieveAll(req){
    }
    
    async update(req){
    }
    async delete(req){
    }
}
module.exports = userservice