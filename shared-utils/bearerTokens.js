// Utility helper for issuing and verifying Bearer JWT tokens.
require('dotenv').config()
const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET
const REFRESH_SECRET = process.env.REFRESH_SECRET
const JWT_EXPIRY = '15m'
const REFRESH_EXPIRY = '7d'

// Generates both an access token and a refresh token for a given user.
const generateToken = async(user) =>{
    const payload = {
        id: user.id,
        email : user.email,
        userType: user.userType
    }
    const accessToken = await jwt.sign(
        payload,
        JWT_SECRET,{
            expiresIn: JWT_EXPIRY
        })
     const refreshPayload = {
        id : user.id
    }
    const refreshToken = await jwt.sign(
        refreshPayload,
        REFRESH_SECRET,{
            expiresIn: REFRESH_EXPIRY
        })
    return {
        accessToken,
        refreshToken
    }
}
const verifyAccessToken = (token) =>{
    try{
        return jwt.verify(token, JWT_SECRET)
    }catch(ex){
        console.error(ex)
    }
}
const verifyRefreshToken = (token) =>{
    try{
        return jwt.verify(token, REFRESH_SECRET)
    }catch(ex){
        console.error(ex)
    }
}

const generateResetToken = async(email) =>{
    const payload = {
        email: email
    }
    const token = await jwt.sign(
        payload,
        JWT_SECRET,{
            expiresIn: '1h'
        })
    return token
}

const verifyResetToken = (token) =>{
    try{
        return jwt.verify(token, JWT_SECRET)
    }catch(ex){
        console.error(ex)
    }
}

module.exports = {
    generateToken,
    verifyAccessToken,
    verifyRefreshToken,
    generateResetToken,
    verifyResetToken
}


