const express = require("express");
const requestsrouter= express.Router();
const {userauth} = require("../middlewares/auth");
const Connectionrequest=require("../models/connectionreq");
const User=require("../models/user");

requestsrouter.post("/request/send/:status/:touserid" ,userauth,async(req,res)=>{
   try{ const fromuserid= req.user._id;
    const touserid= req.params.touserid;
    const status = req.params.status;

    
    const allowedstatus = ["ignored","interested"];
    if(!allowedstatus.includes(status)){
        return res.status(400).json({message: "invalid status type" + status});
    }

    const touser = await User.findById(touserid);
    if(!touser){
        return res.status(404).json({
            message:"user not found"
        });
    }

    //check if there is existing connection request

    const existingconnectionrequest = await Connectionrequest.findOne({
        $or: [
            { fromuserid, touserid},
            {fromuserid:touserid, touserid:fromuserid},
        ],
    });
    if(existingconnectionrequest){
        return res.status(400).send({message: "connection request already exists!!"});
    }

    const connectionrequest = new Connectionrequest({
        fromuserid,
        touserid,
        status,
    });

    const data = await connectionrequest.save();

    res.json({
        message: req.user.firstName + " is " + status + " in "+touser.firstName,
        data,
    });}
    catch(err){
        res.status(400).send("ERROR" + err.message);
    } 
   
});

requestsrouter.post("/request/review/:status/:requestid", userauth, async(req,res)=>{
    try{
        const loggedinuser = req.user;
        const {status,requestid} = req.params;

        const allowedstatus=["accepted", "rejected"];
        if(!allowedstatus.includes(status)){
            return res.status(400).json({message: "status not allowed"});
        }
        const connectionrequest = await Connectionrequest.findOne({
            _id: requestid,
            touserid: loggedinuser._id,
            status: "interested",
        });
        if(!connectionrequest){
            return res.status(404).json({ message: "connection request not found"});
        }
        connectionrequest.status=status;

        const data = await connectionrequest.save();
        res.send("request reviewed");
    }
    catch(err){
        res.status(400).send("ERROR" + " " + err.message);
    }
})
module.exports= requestsrouter;