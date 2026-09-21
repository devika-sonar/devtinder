const express = require("express");
const authrouter= express.Router();
const {validateSignUpData} = require("../utils/validation");
const bcrypt=require("bcrypt");
const User=require("../models/user");
const JWT =require("jsonwebtoken");




authrouter.post("/signup",async (req,res)=>{
try{
    //validation of data
    validateSignUpData(req);
    const {firstName,lastName,emailId,password}=req.body;
    console.log(req.body);
    //encrypt the password
    const passwordhash= await bcrypt.hash(password,10);
    console.log(passwordhash);

    const user=new User({firstName,lastName,email:emailId,password:passwordhash});
 
     await user.save();
   res.send("user added successfully"); 
 }catch(err){
    res.status(400).send("Error occurred while adding user: " + err.message);
 }
  
});


authrouter.post("/login", async (req,res)=>{
    try{
        const{emailId,password}=req.body;
        
console.log("Email received:", emailId);
        const user=await User.findOne({email:emailId});
console.log(user);

        if(!user){
            throw new Error("user email is not valid");
        }
        
        const ispwvalid= await user.validatePassword(password);
        if(ispwvalid){
            
            
              //create a jwt token
const token = await user.getJWT();
            
        //add token to cookie and sent it back to user
        res.cookie("token",token,{expires:new Date(Date.now()+100*3600000)});
         res.send("login successful");

        }else{
            throw new Error("password is not valid");
        }
       
       

        
    } 
    catch(err){
        res.status(400).send( err.message);
    }
})

authrouter.post("/logout", async(req,res)=>{
    res.cookie("token",null,{expires:new Date(Date.now()),

    });
   res.send("logout successful");
});


module.exports= authrouter;