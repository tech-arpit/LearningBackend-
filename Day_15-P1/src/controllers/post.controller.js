const { createPrivateKey } = require("crypto")
const postModel = require("../models/post.model")
const ImageKit =  require("@imagekit/nodejs")
const { toFile} = require("@imagekit/nodejs")
const jwt = require("jsonwebtoken")


const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
})

async function createPostController(req, res){
    console.log(req.body, req.file)

    const token = req.cookies.token

    if(!token){
        return res.status(401).json({
            message:"Token not provided,Unauthorized access"
        })
    }
   let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET )
    } catch (err){
        return res.status(401).json({
            messsage:"user not authorized"
        })
    }

    console.log(decoded)

    const file = await imagekit.files.upload({
        file: await ImageKit.toFile(Buffer.from(req.file.buffer),'file'),
        fileName: "Test",
        folder: "Cohort2-instaClone-Posts"
    })
    
    const post = await postModel.create({
        caption: req.body.caption,
        imageUrl: file.url,
        user: decoded.id
    })

    res.status(201).json({
     message:"post created successfully",
     post
    })
}
module.exports = {
    createPostController
}








