// Data Access Object (DAO) for managing registered users/credentials in the database.
const createResponse = require('../../shared-utils/response')
const connection = require('../database/dbconfig')

class userdao{

    constructor(){
    }
    async create(req){
      return new Promise((resolve, reject)=>{
        const { fn, sn, password, email, userType } = req.body;
        connection.run(`insert into users (fn, sn, password, email, userType) 
                        values(?,?,?,?,?)`, [fn, sn, password, email, userType], 
                        function(err){
                            if(err){
                                return resolve(createResponse(false, null, null, err))
                            }
                            if(this.changes === 0){
                                return resolve(createResponse(false, null, null, "Insertion failed")) 
                            }
                            const userData = {
                                id: this.lastID,
                                email: req.body.email,
                                fn: req.body.fn,
                                sn: req.body.sn
                            }
                            resolve(createResponse(true, userData))
                        })
      })
    }
    async retrieveByEmail(email){
        return new Promise((resolve, reject) =>{
            const query = 'select * from users where email = ?'
            connection.get(query, [email], (err, rows) =>{
                if(err){
                    return reject(createResponse(false, null, null, err))
                }
                if(!rows){
                    return resolve(createResponse(false, null, null, 'No such user'))
                }
                return resolve(createResponse(true, rows))
            })
        })
    }
    async retrieveAll(req){
    }
    
    async updatePassword(email, newPassword) {
        return new Promise((resolve, reject) => {
            const query = 'UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE email = ?';
            connection.run(query, [newPassword, email], function(err) {
                if(err) return resolve(createResponse(false, null, null, err));
                if(this.changes === 0) return resolve(createResponse(false, null, null, "User not found"));
                resolve(createResponse(true));
            });
        });
    }

    async savePasswordResetToken(email, token) {
        return new Promise((resolve, reject) => {
            const query = `INSERT INTO password_resets (email, token, expiresAt) VALUES (?, ?, datetime('now', '+1 hour'))`;
            connection.run(query, [email, token], function(err) {
                if(err) return resolve(createResponse(false, null, null, err));
                resolve(createResponse(true));
            });
        });
    }

    async getPasswordResetToken(token) {
        return new Promise((resolve, reject) => {
            const query = `SELECT * FROM password_resets WHERE token = ? AND expiresAt > datetime('now')`;
            connection.get(query, [token], (err, row) => {
                if(err) return resolve(createResponse(false, null, null, err));
                if(!row) return resolve(createResponse(false, null, null, "Invalid or expired token"));
                resolve(createResponse(true, row));
            });
        });
    }

    async update(req){
    }
    async delete(req){
    }
}
module.exports = userdao