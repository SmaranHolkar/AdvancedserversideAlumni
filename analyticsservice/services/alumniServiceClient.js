// Client for communicating with the external alumni microservice.
const axios = require('axios')
const createResponse = require('../../shared-utils/response')
require('dotenv').config()

// Authentication service client for handling API communications with the alumni service.
const ALUMNI_SERVICE_API_KEY = process.env.ALUMNI_SERVICE_API_KEY || 'default-web-key' // fallback for testing if missing in .env
const ALUMNI_BASE_URL = process.env.ALUMNI_BASE_URL || 'http://localhost:3002' // Needs to point to Alumni server port

const alumniClient = axios.create({
    baseURL: ALUMNI_BASE_URL,
    headers: {
        'x-api-key' : ALUMNI_SERVICE_API_KEY,
        'Content-Type': 'application/json'
    }
})

// Function to fetch raw analytics data from the alumni service.
const fetchAnalyticsData = async () => {
    try {
        const response = await alumniClient.get('/alumni/analytics-export')
        return response.data;
    } catch (err) {
        return createResponse(false, null, null, 'Error fetching analytics data from alumni service');
    }
}

module.exports = {
    fetchAnalyticsData
}
