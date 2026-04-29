// Service layer containing business logic for alumni operations.

// Import the Alumni Data Access Object for database operations
const alumnidao = require('../daos/alumidao')
// Import authentication client for login and registration
const {login, register} = require('./authServiceClient')
// Import bearer token utility for authentication
const bearerTokens = require('../../shared-utils/bearerTokens')
// Import response utility for standardized API responses
const createResponse = require('../../shared-utils/response')

/**
 * Service class for handling alumni-related business logic.
 * Acts as an intermediary between routes/controllers and the data access layer.
 */
class alumniservice{
    /**
     * Initialize the service with a new instance of the alumni DAO.
     */
    constructor(){
        this.dao = new alumnidao()
    }
    /**
     * Register a new alumni user.
     * Validates input, enforces password policy, and delegates registration to the auth service.

     */
    async create(req){
        const fn = req.body.fn
        const sn = req.body.sn
        const password = req.body.password
        const email = req.body.email

        // Validate required fields
        if(fn.trim() === '' || 
        sn.trim() === '' ||
        email.trim() === '' || 
        password.trim() === ''){
            return createResponse(false, null, null, "Please Fill in all fields") 
        }
        // Enforce password length
        if(password.length < 8){
            return createResponse(false, null, null, "Password should be eight ot more characters long")
        }
        // Register user via authentication service
        const response = await register(req)
        if(!response.success) return response;
        // Create alumni profile in the database
        const alumniresponse = await this.dao.create(response.data.id)
        return response
    }
    /**
     * Authenticate an alumni user by email and password.
     * Issues a bearer token on successful login.
     */
    async retrieveByEmail(req){
        const password = req.body.password
        const email = req.body.email

        // Validate required fields
        if(email.trim() === '' || password.trim() ==='')        {
            return createResponse(false, null, null, "Please Fill in all fields") 
        }
        // Attempt login via authentication service
        const response = await login(req)
        if(!response.success)
        {
            return createResponse(false, null, null, 'Incorrect credentials')
        }
        // Generate bearer token for session
        const token = await bearerTokens.generateToken(response.data)
       
        return createResponse(true, token, null, null)
    }
    /**
     * Add a degree to an alumni profile.
   
     */
    async addDegree(req) {
        const { degreeName, institutionUrl, completionDate } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !degreeName) return createResponse(false, null, null, "Missing fields");
        return await this.dao.addDegree(alumniID, degreeName, institutionUrl, completionDate);
    }
    /**
     * Add a professional certification to an alumni profile.
 
     */
    async addCertification(req) {
        const { certName, certUrl, completionDate } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !certName) return createResponse(false, null, null, "Missing fields");
        return await this.dao.addCertification(alumniID, certName, certUrl, completionDate);
    }
    /**
     * Add a professional licence to an alumni profile.

     */
    async addLicence(req) {
        const { licenceName, licenceUrl, completionDate } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !licenceName) return createResponse(false, null, null, "Missing fields");
        return await this.dao.addLicence(alumniID, licenceName, licenceUrl, completionDate);
    }
    /**
     * Add a short professional course to an alumni profile.

     */
    async addCourse(req) {
        const { courseName, courseUrl, completionDate } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !courseName) return createResponse(false, null, null, "Missing fields");
        return await this.dao.addCourse(alumniID, courseName, courseUrl, completionDate);
    }
    /**
     * Add an employment record to an alumni profile.

     */
    async addEmployment(req) {
        const { companyName, role, startDate, endDate } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !companyName) return createResponse(false, null, null, "Missing fields");
        return await this.dao.addEmployment(alumniID, companyName, role, startDate, endDate);
    }
    /**
     * Update the LinkedIn profile URL for an alumni.

     */
    async updateLinkedIn(req) {
        const { linkedinUrl } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !linkedinUrl) return createResponse(false, null, null, "Missing fields");
        return await this.dao.updateLinkedIn(alumniID, linkedinUrl);
    }
    /**
     * Upload or update the profile image for an alumni.
   
     */
    async uploadImage(req) {
        const { imagePath } = req.body;
        const alumniID = req.user ? req.user.id : req.body.alumniID;
        if(!alumniID || !imagePath) return createResponse(false, null, null, "Missing fields or file");
        return await this.dao.updateProfilePic(alumniID, imagePath);
    }

    /**
     * Retrieve the currently featured Alumni of the Day.

     */
    async getAlumniOfTheDay(){
        return await this.dao.getAlumniOfTheDay()
    }

    /**
     * Get the profile completion status for an alumni.
     */
    async getProfileCompletion(req) {
        const alumniID = req.user.id;
        return await this.dao.getProfileCompletionStatus(alumniID);
    }

    /**
     * Delete a specific entry (degree, certification, etc.) from an alumni profile.
     */
    async deleteProfileEntry(req) {
        const alumniID = req.user.id;
        const type = req.params.type;
        const entryID = req.params.id;
        return await this.dao.deleteProfileEntry(alumniID, type, entryID);
    }

    /**
     * Export all analytical data securely.
     */
    async exportAnalyticsData() {
        return await this.dao.getAllAlumniData();
    }
}

// Export the alumni service class for use in routes/controllers
module.exports = alumniservice