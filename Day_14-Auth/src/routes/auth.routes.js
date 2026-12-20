const express = require("express");
const authRouter = express.Router();
const userModel = require("../models/user.model");
 // we never store password in a plain text we store it in hash 
const crypto = require("crypto");
const jwt = require("jsonwebtoken");


// POST
// /api/auth/register
authRouter.post("/register", async(req,res)=>{
  const { name , email , password} = req.body

  // finding if the user exists with this email id or not 
  const isUserExists = await userModel.findOne({email})
  // if userExists then return 
  if(isUserExists){
    return res.status(409).json({
      message: "user already exists"
    })
  }
 // if not then create user 
const user = await userModel.create({
  name, email , 
  password: crypto.createHash('sha256').update(password).digest('hex')
  // this line will convert your password into hash and we save that  hash in db
})
const token = jwt.sign({
  id: user._id, 
},process.env.JWT_SECRET,{expiresIn:"1h"})
 
res.cookie("token", token)// this line stores the token with the name of token on
                           //  the client side in cookie storage 
res.status(201).json({
  message:"user registered successfully",
  user:{
    name:user.name,
    email:user.email,
  }
}) 


})
//--------get-me --------------------------------------------------------------------------
authRouter.get("/get-me",async(req,res)=>{

  const token = req.cookies.token // token mil jayega 
  
  const decoded = jwt.verify(token , process.env.JWT_SECRET) // verifying token to avoid forgery 
   
  const user = await userModel.findById(decoded.id)
  res.json({
    name: user.name,
    email: user.email,

  })


})
// ----------------------------Login --------------------------------------------------------------------
authRouter.post("/login", async(req, res)=>{

  const { email , password} = req.body
  const user = await userModel.findOne({email})

  if(!user){
    return res.status(404).json({
      message:"User not found "
    })
  }
  // we cant check hash password with plaintextpassword 
  // so we have to convert it then check it
 // speaciality of hashing is that if you gave same input it will give same output 
  const hash = crypto.createHash('sha256').update(password).digest('hex')
  
  const isPasswordValid = hash === user.password 
  if(!isPasswordValid){
    return res.status(401).json({
      message:"Password is invalid"
    })
  }
   
  const token = jwt.sign({
    id: user._id,
  },process.env.JWT_SECRET,{expiresIn:"1h"})

  res.cookie("token", token )
  res.json({
    message: "User logged in successfully",
    user: {
      name:user.name,
      email: user.email,
    }
  })




})


module.exports = authRouter