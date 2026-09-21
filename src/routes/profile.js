const express = require("express");
const profilerouter= express.Router();
const {userauth} = require("../middlewares/auth");
const {validateeditprofiledata} = require("../utils/validation");
const User=require("../models/user");


profilerouter.get("/getprofile",userauth,async(req,res)=>{
try{ 

 const user= req.user;
 res.send(user);
 }
catch(err){
        res.status(400).send( err.message); 
}
});

profilerouter.patch("/profile/edit", userauth,async(req,res)=>{

   try{
    if(!validateeditprofiledata(req)){
        throw new Error("invalid edit request");}
    
       const loggedinuser=req.user;
        console.log(loggedinuser);
        
       Object.keys(req.body).forEach((key)=>(loggedinuser[key]=req.body[key]));

       await loggedinuser.save();
       console.log(loggedinuser);

       res.send("edit successfull");
    }
    

    catch(err){
        res.status(400).send("ERROR: " + err.message);
    }
   

});
module.exports= profilerouter;