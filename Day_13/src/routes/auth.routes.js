const express = require("express");
const userModel = require("../models/user.model");
const { response } = require("../app");
const jwt = require("jsonwebtoken");

const authRouter = express.Router();

// before hiting any api we have use prefix
// /api/auth/register
authRouter.post("/register", async (req, res) => {
  const { email, name, password } = req.body;

  const isUserAlreadyExists = await userModel.findOne({ email });
  if (isUserAlreadyExists) {
    return res.status(409).json({
      message: "User already exist with this email address",
    });
  }

  const user = await userModel.create({
    email,
    password,
    name,
  });
  //jab hum token create krte hai
  //  user ka data dete hai aur jwtSecret dete h
  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    process.env.JWT_SECRET,
  );

  res.cookie("jwt_token", token);

  res.status(201).json({
    message: "user registered successfully",
    user,
    token,
  });
  //400 --->Tells the client that the server cannot or will not process the request due to a client-side error.
  //409---> Tells the client that the request is valid in format, but cannot be completed because it clashes with the resource's current state.
});

//api/auth/protected 

authRouter.post("/protected",(req, res)=>{
    console.log(req.cookies)

    res.status(200).json({
        message:"This is a protected route "
    })
})

module.exports = authRouter;
