const mongoose=require("mongoose");
const validator=require("validator");
const bcrypt= require("bcrypt");
const JWT =require("jsonwebtoken");

const userschema=new mongoose.Schema({
    firstName:{
        type:String,
        required:true,
        index:true,
        minlength:3,
        maxlength:20,
    },
    lastName:{
        type:String,
        
    },
    email:{
        type:String,
        required:true,
        unique:true,
        //mongodb automatomatically creates ann id for unique:true
        lowercase:true,
        trim:true,
        validate(value){
            if(!validator.isEmail(value)){
                throw new Error("invalid email");
            }
        }
    },
    password:{
        type:String,
        required:true,
         validate(value){
            if(!validator.isStrongPassword(value)){
                throw new Error("enter a strong password");
            }
        }
    },
    age:{
        type:Number,
        min: 18,
    },
    gender:{
        type:String,
        enum:{
            values:["male","female","other"],
            message: `{VALUE} is not a valid gender type`
        },
        validate(value){
            //this validate method only gets called for a new document not for updation of exixting document.lekin agar karna hi hoga to patch method me run validators true karna hoga
            if(!["male","female","others"].includes(value)){
                throw new Error ("gender must be male, female or others");
            }
        }


    },
    photourl:{
        type:String,
        default:"https://www.magnific.com/free-vector/user-blue-gradient_145856969.htm#fromView=keyword&page=1&position=3&uuid=748a09c9-d7ee-49fc-b353-6e0a76e18dec&track=ais_hybrid&query=Dummy",
         validate(value){
            if(!validator.isURL(value)){
                throw new Error("invalid URL");
            }
        },
    },
    about:{
        type:String,
        default:"heeheheheheeehh komedy horii",
    },
    skills:{
        type:[String]
        
    },
    

},{timestamps:true});

userschema.index({firstName:1, lastName:1});
userschema.index({gender:1});

userschema.methods.getJWT = async function(){
    const user= this;
      const token=await JWT.sign({_id:user._id}, "hehehe",{expiresIn:'7d'});

      return token;
};
userschema.methods.validatePassword= async function(passwordinputbyuser){
    const user= this;
    const passwordHash= user.password;
    const isPasswordValid = await bcrypt.compare(passwordinputbyuser,passwordHash);

    return isPasswordValid;
}

module.exports=mongoose.model("user",userschema);


 