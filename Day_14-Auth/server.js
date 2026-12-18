require('dotenv').config()

const app = require("./src/app")
const connectToDB = require("./src/config/database.js")
const userModel = require('./src/models/user.model.js')
const crypto = require("crypto")

connectToDB()

app.listen(3000,()=>{
    console.log("Server is running on port 3000")
})


