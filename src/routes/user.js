
const express = require("express");
const userrouter= express.Router();
const { userauth} = require("../middlewares/auth");
const Connectionrequest = require("../models/connectionreq");
const User = require("../models/user");

const user_safe_data="firstName lastName photourl age gender about skills"
//to get all the pending connection requests of an user

userrouter.get("/user/requests/recieved", userauth, async(req,res)=>{
    try{
        const loggedinuser= req.user;
        const connectionrequests = await Connectionrequest.find({touserid: loggedinuser._id,
            status: "interested",
        }).populate("fromuserid","firstName lastName photourl age gender about skills")

        res.json({
            message: "data fetched successfully",
            data : connectionrequests,
        });
    }
catch(err){
    res.status(404).send("error" + err.message);
}
}) 

//get no. of user connections
userrouter.get("/user/connections", userauth,async(req,res)=>{
    try{
        const loggedinuser= req.user;
        const connectionrequests = await Connectionrequest.find({
            $or:[
                {touserid: loggedinuser._id, status:"accepted"},
                {fromuserid: loggedinuser._id, status: "accepted"},
            ],
        }).populate("fromuserid", user_safe_data)
        .populate("touserid",user_safe_data);

        const data = connectionrequests.map((row)=>{
            if(row.fromuserid._id.toString() === loggedinuser._id.toString()){
                return row.touserid;
            }
            return row.fromuserid;
        });

        res.json({data: connectionrequests});
    }
    catch(err){
        res.status(400).send("error" + " " + err.message);
    }
});

userrouter.get("/feed" , userauth, async (req,res)=>{
 try{
     const loggedinuser= req.user;

     const page = parseInt(req.query.page) || 1;
     let limit = parseInt(req.query.limit) || 10;
     limit =limit>50 ?50:limit;

     const skip = (page-1)*limit;
     
    const connectionrequests = await Connectionrequest.find({$or: [{fromuserid: loggedinuser._id},{touserid: loggedinuser._id}],}).select("fromuserid touserid");

    const hiddenuserfromfeed= new Set();

    connectionrequests.forEach((req)=>{
        hiddenuserfromfeed.add(req.fromuserid.toString());
        hiddenuserfromfeed.add(req.touserid.toString());
    });
    const users = await User.find({
        $and:[
       { _id: {$nin: Array.from(hiddenuserfromfeed)}},
       {_id:{$ne:loggedinuser._id}},]
    }).select(user_safe_data)
    .skip(skip)
    .limit(limit);
    res.send(users);


}catch(err){
    res.status(400).send("error" + err.message);
}

});

module.exports= userrouter;