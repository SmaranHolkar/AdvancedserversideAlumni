// Import the database connection configuration
const connection = require('../database/dbconfig')
// Import response utility for standardized API responses
const createResponse = require('../../shared-utils/response')

/**
 * Data Access Object for alumni-related database operations.
 * Handles all direct interactions with the alumni, degrees, certifications, etc. tables.
 */
class alumnidao{
    /**
     * Initialize the DAO (no special setup required).
     */
    constructor(){
        // No initialization needed
    }
    /**
     * Create an alumni profile when a user registers.

     */
    async create(id){
        new Promise((resolve, reject) =>{
            const query = `insert into alumni (id, profilePic, linkedinUrl) values (?, ?, ?)`
            connection.run(query, [id, " ", " "], function(err){
                if(err){
                    return resolve(createResponse(true, null, null, null))
                }
                if(this.changes === 0){
                    return  resolve(createResponse(true, null, null, null))
                }
                resolve(createResponse(true, null, null, null))
            })
        })
    }
    /**
     * Add a degree to an alumni profile.

     */
    async addDegree(alumniID, degreeName, institutionUrl, completionDate) {
        return new Promise((resolve, reject) => {
            const query = `insert into degrees (alumniID, degreeName, institutionUrl, completionDate) values (?, ?, ?, ?)`
            connection.run(query, [alumniID, degreeName, institutionUrl, completionDate], function(err){
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, { id: this.lastID }, null, "Degree added"))
            })
        })
    }
    /**
     * Add a certification to an alumni profile.
     */
    async addCertification(alumniID, certName, certUrl, completionDate) {
        return new Promise((resolve, reject) => {
            connection.run(`insert into certifications (alumniID, certName, certUrl, completionDate) values (?, ?, ?, ?)`, 
            [alumniID, certName, certUrl, completionDate], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, { id: this.lastID }, null, "Certification added"))
            })
        })
    }
    /**
     * Add a licence to an alumni profile.
     */
    async addLicence(alumniID, licenceName, licenceUrl, completionDate) {
        return new Promise((resolve, reject) => {
            connection.run(`insert into licences (alumniID, licenceName, licenceUrl, completionDate) values (?, ?, ?, ?)`, 
            [alumniID, licenceName, licenceUrl, completionDate], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, null, null, "Licence added"))
            })
        })
    }
    /**
     * Add a short course to an alumni profile.
     */
    async addCourse(alumniID, courseName, courseUrl, completionDate) {
        return new Promise((resolve, reject) => {
            connection.run(`insert into courses (alumniID, courseName, courseUrl, completionDate) values (?, ?, ?, ?)`, 
            [alumniID, courseName, courseUrl, completionDate], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, null, null, "Course added"))
            })
        })
    }
    /**
     * Add an employment record to an alumni profile.
     */
    async addEmployment(alumniID, companyName, role, startDate, endDate) {
        return new Promise((resolve, reject) => {
            connection.run(`insert into employment (alumniID, companyName, role, startDate, endDate) values (?, ?, ?, ?, ?)`, 
            [alumniID, companyName, role, startDate, endDate], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, { id: this.lastID }, null, "Employment added"))
            })
        })
    }   
    /**
     * Update the LinkedIn URL for an alumni profile.
     */
    async updateLinkedIn(alumniID, linkedinUrl) {
        return new Promise((resolve, reject) => {
            connection.run(`update alumni set linkedinUrl = ? where id = ?`, [linkedinUrl, alumniID], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, null, null, "LinkedIn updated"))
            })
        })
    }
    /**
     * Update the profile picture for an alumni profile.
     */
    async updateProfilePic(alumniID, profilePic) {
        return new Promise((resolve, reject) => {
            connection.run(`update alumni set profilePic = ? where id = ?`, [profilePic, alumniID], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message))
                resolve(createResponse(true, null, null, "Profile Pic updated"))
            })
        })
    }
    /**
     * Placeholder for retrieving an alumni by ID (not implemented).
     */
    async retrieveByID(id){
        // Not implemented
    }
    /**
     * Get the currently featured Alumni of the Day.
     
     */
    async getAlumniOfTheDay(){
        return new Promise((resolve, reject) => {
            const dateStr = new Date().toISOString().split('T')[0];
            const query = `
                SELECT a.id, a.profilePic, a.linkedinUrl, b.amount as highestBid 
                FROM alumni_of_the_day aod
                JOIN alumni a ON aod.alumniID = a.id
                JOIN bids b ON b.alumniID = a.id AND date(b.createdAt) = date('now', '-1 day')
                WHERE aod.date = ? 
                LIMIT 1
            `;
            connection.get(query, [dateStr], (err, row) => {
                if (err) return resolve(createResponse(false, null, null, err.message));
                if (!row) return resolve(createResponse(false, null, null, "No Alumni of the Day available"));
                
                resolve(createResponse(true, {
                    name: "Alumni " + row.id, 
                    class: "2020",
                    job: "Professional",
                    quote: "The future belongs to those who prepare for it.",
                    highestBid: row.highestBid,
                    timeRemaining: "Ends at midnight"
                }));
            });
        });
    }

    /**
     * Delete a specific entry (degree, certification, etc.) from an alumni profile.
     * Only allows deletion from whitelisted tables.

     */
    async deleteProfileEntry(alumniID, table, entryID) {
        return new Promise((resolve, reject) => {
            const allowedTables = ['degrees', 'certifications', 'licences', 'courses', 'employment'];
            if (!allowedTables.includes(table)) return resolve(createResponse(false, null, null, "Invalid table"));
            
            connection.run(`DELETE FROM ${table} WHERE id = ? AND alumniID = ?`, [entryID, alumniID], function(err) {
                if(err) return resolve(createResponse(false, null, null, err.message));
                resolve(createResponse(true, null, null, "Deleted successfully"));
            });
        });
    }

    /**
     * Calculate the profile completion status for an alumni.
     * Checks for presence of degrees, certifications, licences, courses, employment, and profile info.
   
     */
    async getProfileCompletionStatus(alumniID) {
        return new Promise((resolve, reject) => {
            let score = 0;
            let checksCompleted = 0;
            const checkDone = () => {
                checksCompleted++;
                if (checksCompleted === 6) resolve(createResponse(true, { score: Math.round((score / 6) * 100) }));
            };

            connection.get(`SELECT 1 FROM degrees WHERE alumniID = ? LIMIT 1`, [alumniID], (err, row) => { if (row) score++; checkDone(); });
            connection.get(`SELECT 1 FROM certifications WHERE alumniID = ? LIMIT 1`, [alumniID], (err, row) => { if (row) row ? score++ : 0; checkDone(); });
            connection.get(`SELECT 1 FROM licences WHERE alumniID = ? LIMIT 1`, [alumniID], (err, row) => { if (row) score++; checkDone(); });
            connection.get(`SELECT 1 FROM courses WHERE alumniID = ? LIMIT 1`, [alumniID], (err, row) => { if (row) score++; checkDone(); });
            connection.get(`SELECT 1 FROM employment WHERE alumniID = ? LIMIT 1`, [alumniID], (err, row) => { if (row) score++; checkDone(); });
            connection.get(`SELECT profilePic, linkedinUrl FROM alumni WHERE id = ?`, [alumniID], (err, row) => { 
                if (row && (row.profilePic || row.linkedinUrl)) score++; 
                checkDone(); 
            });
        });
    }

    /**
     * Get all alumni data for the analytics dashboard export.
     */
    async getAllAlumniData() {
        return new Promise((resolve, reject) => {
            const data = {
                degrees: [],
                certifications: [],
                courses: [],
                employment: []
            };
            let queriesCompleted = 0;
            const checkDone = () => {
                queriesCompleted++;
                if (queriesCompleted === 4) resolve(createResponse(true, data));
            };

            connection.all(`SELECT * FROM degrees`, [], (err, rows) => { 
                if (!err && rows) data.degrees = rows; 
                checkDone(); 
            });
            connection.all(`SELECT * FROM certifications`, [], (err, rows) => { 
                if (!err && rows) data.certifications = rows; 
                checkDone(); 
            });
            connection.all(`SELECT * FROM courses`, [], (err, rows) => { 
                if (!err && rows) data.courses = rows; 
                checkDone(); 
            });
            connection.all(`SELECT * FROM employment`, [], (err, rows) => { 
                if (!err && rows) data.employment = rows; 
                checkDone(); 
            });
        });
    }
}

// Export the alumni DAO class for use in services/controllers
module.exports = alumnidao