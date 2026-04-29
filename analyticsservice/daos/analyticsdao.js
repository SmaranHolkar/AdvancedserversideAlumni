// Data Access Object (DAO) for analytics profile operations.
const connection = require('../database/dbconfig')
const createResponse = require('../../shared-utils/response')

class analyticsDao{

    constructor(){
    }
    async createProfileRecord(profileId){
        return new Promise((resolve, reject)=>{
            connection.run(`insert into analytics_profiles (id, profilePic, linkedinUrl) values(?,?,?)`, [profileId, '', ''], function(err){
                if(err){
                    return resolve(createResponse(false, null, null, err))
                }
                if(this.changes === 0){
                    return resolve(createResponse(false, null, null, 'Insertion failed'))
                }
                const profileData = {
                    id: profileId,
                    profilePic: '',
                    linkedinUrl: ''
                }
                return resolve(createResponse(true, profileData))
            })
        })
    }

    // Fetch the analytics profile with the highest appearance count this month
    async getFeaturedProfile(){
        return new Promise((resolve, reject)=>{
            connection.get(`select * from analytics_profiles order by thisMonthappearanceCount desc limit 1`, [], function(err, row){
                if(err){
                    return resolve(createResponse(false, null, null, err))
                }
                if(!row){
                    return resolve(createResponse(false, null, null, 'No featured profile found'))
                }
                return resolve(createResponse(true, row))
            })
        })
    }
}

module.exports = analyticsDao