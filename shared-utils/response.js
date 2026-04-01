// Standardizes API response structures across microservices.
// Ensures uniform format containing success status, data, service identifier and error details.
const createResponse = async (success, data = null, serviceID = null, error = null)=>{
    const msg = error?.message || error;
    return {
        success,
        data,
        serviceID,
        error: msg,
        message: msg
    }
}
module.exports = createResponse