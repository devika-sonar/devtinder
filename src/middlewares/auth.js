const User = require("../models/user");
const jwt= require("jsonwebtoken");


const userauth=async (req,res,next)=>{
   try {//read token from req cookies
    const cookies = req.cookies;
    const {token}= req.cookies;
    if(!token){
        throw new Error("token is not valid")
    }
 
    //validate token
    const decodedmsg= await jwt.verify(token,"hehehe");
    const {_id}= decodedmsg;
    const user= await User.findById(_id);
    if(!user){
        throw new Error("user not found");
    }
    req.user=user;
    next();}
    catch(err){
        res.status(404).send(err.message);
    }
    

    
    //find the user
};

module.exports={userauth};