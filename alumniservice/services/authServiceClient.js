// Client for communicating with the external authentication microservice.
const { application } = require('express')
const hash = require('../../shared-utils/hashServiceID')
const axios = require('axios')
const createResponse = require('../../shared-utils/response')
require('dotenv').config()
// Authentication service client for handling user registration and login via the external auth service.
const AUTH_SERVICE_API_KEY = process.env.AUTH_SERVICE_API_KEY
const BASE_URL = process.env.BASE_URL
const AUTH_SERVICE_ID = process.env.AUTH_SERVICE_ID
// Create an Axios instance for communicating with the authentication service, including necessary headers for API key authentication.
const authClient = axios.create({
    baseURL:BASE_URL,
    headers:{
        'x-api-key' : AUTH_SERVICE_API_KEY,
        'Content-Type': 'application/json'
    }
})// Function to verify that the service ID returned by the authentication service matches the expected hashed service ID for security purposes.
const verifyServiceID = async (serviceID) =>{
    const myCopyOfHASHEDAUTH_SERVICE_ID = await hash(AUTH_SERVICE_ID)
    if(!serviceID){
        return await createResponse(false, null, null, 'Invalid Service ID')
    }
    if(myCopyOfHASHEDAUTH_SERVICE_ID != serviceID){
        return await createResponse(false)
    }
    return await createResponse(true)
}
// Function to handle user login by sending credentials to the authentication service and verifying the response.
const login = async(req) =>{
    const response = await authClient.post('/user/retrieveByEmail', req.body)
    const isServiceValid = await verifyServiceID(response.data.serviceID)
    if(!isServiceValid.success) return response.data;
    
    return response.data;
}// Function to handle user registration by sending user details to the authentication service and verifying the response.
const register = async(req) =>{
    const response = await authClient.post('/user/create', req.body)
    console.log(response.data)
    if(!await verifyServiceID(response.data.serviceID))
    {
        return 
    }
    return response.data

}

const verifyApiKey = async(apiKey) =>{
    try {
        const response = await authClient.post('/apikey/verify', { apiKey });
        return response.data;
    } catch (err) {
        return createResponse(false, null, null, 'Error verifying API key');
    }
}

const logApiKeyUsage = async(apiKey, endpoint) => {
    try {
        await authClient.post('/apikey/log', { apiKey, endpoint });
    } catch (err) {
        console.error("Failed to log API key usage:", err.message);
    }
}

module.exports = {
    login,
    register,
    verifyApiKey,
    logApiKeyUsage
}