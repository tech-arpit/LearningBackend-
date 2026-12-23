const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken");





async function registerController(req, res){
  const { email, username, password, bio, profileImage } = req.body;

  // const isUserExistsByEmail = await userModel.findOne({email})
  // if(! isUserExistsByEmail){
  //     return res.status(409).json({
  //         message:"user already exist with same email"
  //     })
  // }

  // const isUserExistsByUsername = await userModel.findOne({username})
  // if(!isUserExistsByUsername){
  //     return re.status(409).json({
  //         message:"user already exist by username"
  //     })
  // }

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });
  if (isUserAlreadyExists) {
    return res.status(409).json({
      message:
        "User already exists " +
        (isUserAlreadyExists.email == email
          ? "email already exists"
          : "username already exists"),
    });
  }

 // const hash = crypto.createHash("sha256").update(password).digest("hex");
    const hash = await bcrypt.hash(password , 10)

  const user = await userModel.create({
    username,
    email,
    bio,
    profileImage,
    password: hash,
  });

  const token = jwt.sign(
    {
      // --->user ka dataHona chahiye
      // --->data unique hona chahiye
      id: user._id,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token);

  res.status(201).json({
    message: "user registered successfully",
    user: {
      email: user.email,
      username: user.username,
      bio: user.bio,
      profileImage: user.profileImage,
    },
  });
}

async function loginController(req, res){
  const { username, email, password } = req.body;
  // username , password ya fir
  // email , password
  const user = await userModel.findOne({
    //$or:[] --- Array of conditions in which every Object define one condition
    $or: [
      {
        //condition
        username: username,
      },
      {
        //condition
        email: email,
      },
    ],
  });
  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }
  // const hash = crypto.createHash("sha256").update(password).digest("hex");
  // const isPasswordValid = hash == user.password;
  const isPasswordValid = await bcrypt.compare(password , user.password) //this line will convert&compare password 

  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Passowrd invalid",
    });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d", });

  res.cookie("token",token)

  res.status(200).json({
    message:"User logged in successfully",

    user:{
        username: user.username,
        email: user.email,
        bio: user.bio,
        profileImage: user.profileImage 
    }
 })

}

module.exports = {
    registerController , loginController
}