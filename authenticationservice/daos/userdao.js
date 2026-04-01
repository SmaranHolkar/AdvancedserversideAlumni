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
    
    async update(req){
    }
    async delete(req){
    }
}
module.exports = userdao