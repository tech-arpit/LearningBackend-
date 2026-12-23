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

async function getPostController(req,res){

    const token = req.cookies.token 
     if(!token){
        return res.status(401).json({
            message:"Unauthorized access"
        })
    }
   let decoded; // decoded ke andar user ki Id aa jati h 
                // jo bhi user req. krta h woh apni id ke sath token bhi bhejta hai toh hmara server usse read krke bta deta h jiss bhi user ka token hota hai 

   try{
        decoded = jwt.verify(token , process.env.JWT_SECRET)
   } catch(err){
    return res.status(401).json({
        message:"Token Invalid"
    })
   }
   const userId = decoded.id

   const posts = await postModel.find({
    user: userId
   })
   res.status(200).json({
    message:"Posts fetched successfully",
    posts
   })
}

async function getPostDetailsController(req,res) {

    const token = req.cookies.token 
    if(!token){
        return res.status(401).json({
            message:"Unauthorized access"
        })
    }
    let decoded ;
    try{
        decoded = jwt.verify(token , process.env.JWT_SECRET)
    } catch(err){
        return res.status(401).json({
            message:"Invalid token"
        })
    }
    const userId = decoded.id
    const {postId} = req.params

    const post = await postModel.findById(postId)
    if(!post){
        return res.status(404).json({
            message:"post not found"
        })
    }

    const isValidUser = post.user.toString() === userId
    if(!isValidUser){
        return res.status(403).json({
            message:"Forbidden content"
        })
    }
    
    return res.status(200).json({
        message:"post fetched successfuly",
        post

    })
    
}

module.exports = {
    createPostController,
    getPostController,
    getPostDetailsController

}








