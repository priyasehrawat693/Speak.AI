const mongoose=require("mongoose");

const userSchema = new mongoose.Schema({
     email:{
        type:String,
        unique:true,
        required: true,
        lowercase: true,
        trim: true
     },
     username:{
        type:String,
        unique:true,
        required: true,
        trim: true
     },
     password:{
        type:String,
        required: true,
        select: false
     }
});

const userModel=mongoose.model("user",userSchema);

module.exports=userModel;