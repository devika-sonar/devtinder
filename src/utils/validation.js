const validator = require("validator");
const validateSignUpData = (req)=>{
    const { firstName, lastName, emailId, password}= req.body;

    if(!firstName || !lastName )
        {
        throw new Error("name is not valid");
    }
        if(!validator.isEmail(emailId)){
            throw new Error("email is not valid");
        }
        if(!validator.isStrongPassword(password)){
            throw new Error("password is not strong enough");
        }
};

const validateeditprofiledata = (req)=>{
    const allowededitfields = [
        "firstName",
        "lastName",
        "emailId",
        "photourl",
        "gender",
        "age",
        "about",
        "skills"
    ];
    const iseditallowed = Object.keys(req.body).every((field)=>allowededitfields.includes(field)
);
return iseditallowed;
};



module.exports = { 
validateSignUpData,validateeditprofiledata };