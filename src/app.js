const express= require("express");

const app= express();
const connectDB=require("./config/database");




app.use(express.json());
const cookieParser= require("cookie-parser");
app.use(cookieParser());

const authrouter = require("./routes/auth");
const profilerouter = require("./routes/profile");
const requestsrouter = require("./routes/requests");
const userrouter = require("./routes/user");

app.use("/",authrouter);
app.use("/",profilerouter);
app.use("/",requestsrouter);
app.use("/",userrouter);


connectDB()
.then(()=>{
    console.log("DB connected");
    app.listen(7777,()=>{
    console.log("server is running");
});

})
.catch((err)=>{
    console.log("DB connection failed" + err.message);
});
