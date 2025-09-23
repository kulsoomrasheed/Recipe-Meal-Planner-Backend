const mongoose = require('mongoose')

const userSchema= mongoose.Schema({
email: {required: true, unique: true ,type:String},
  username: { type: String, required: true, unique: true },
  pass: { type: String, required: true }
},{
    versionKey:false
})

const UserModel= mongoose.model("User",userSchema)

module.exports = {UserModel}