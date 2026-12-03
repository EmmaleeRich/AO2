var mongoose = require('mongoose');
const {ObjectId} = require("mongodb");

const userSchema = new mongoose.Schema({
    username: String,
    password: String
})

module.exports = mongoose.model("Users", userSchema);