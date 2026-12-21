const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        unique:[ true,"user name already exists"],
        required:[true, "user name is required"]
    },
    email:{
        type: String ,
        unique:[true,"email already exists"],
        unique:[true , "Email is required"]
    },
    password:{
        type:String,
        required:[true,"Password is required"]
    },
    bio:String,
    profileImage:{
        type: String,
        default:"https://ik.imagekit.io/huxlqjjec5/default%20image.avif"
    }
})

const userModel = mongoose.model("users",userSchema)
module.exports = userModel