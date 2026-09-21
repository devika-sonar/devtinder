const mongoose= require("mongoose");

const connectionrequestschema = new mongoose.Schema({
    fromuserid:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required:true,
    },

    touserid:{
        type: mongoose.Schema.Types.ObjectId,
         required:true,
    },
    status:{
        type: String,
         required:true,
        enum:{
            values: ["ignored","interested","accepted","rejected"],
            message: `{VALUE} is incorrect status type`
        }
    }
},
{
    timestamps: true,
});

connectionrequestschema.index({
    fromuserid:1, touserid:1
});





connectionrequestschema.pre("save",function(next){
    const connectionrequest = this;
    if(connectionrequest.fromuserid.equals(connectionrequest.touserid)){
        throw new Error("cannot send connection request to yourself");
    }
    
})


const Connectionrequestmodel = new mongoose.model("connectionrequest", connectionrequestschema);

module.exports = Connectionrequestmodel;