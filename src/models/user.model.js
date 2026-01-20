import mongoose,{Schema} from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"
const userSchema= new Schema(
    {
        userName:{
            type:String,
            required:true,
            lowercase:true,
            unique:true,
            trim:true,
            index:true //to make a field searchable in an optimised way
        },

         email:{
            type:String,
            required:true,
            lowercase:true,
            unique:true,
            trim:true
        },
         fullname:{
            type:String,
            required:true,
            trim:true,
            index:true
        },
         avatar:{
            type:String,
            required:true,
           
           
        },
        coverImage:{
            type:String,
        },
        watchhistory:[
            {
                type: Schema.Types.ObjectId,
                ref:"Video"
            }
        ],
        password:{
            type:String,
            required:[true,'password is required']
        },
        refreshToken:{
            type:String
        }
    },{timestamps:true}
)

userSchema.pre("save",async function(next){
    if(!this.isModified("password")) return; //isModified is available to check  whether a specified field is modified or not 
    this.password=await bcrypt.hash(this.password,10)
    
});

//userSchema.methods is a mongoose feature which allows us to use diff methods and we can also create our own methods.
userSchema.methods.isPasswordCorrect=async function(password){
     return await bcrypt.compare(password,this.password) //here this.password is  the encrypted pass 
}

//to generate access token
userSchema.methods.accessTokenGenerator= function(){
  return jwt.sign(
    {
        _id:this._id,
        email:this.email,
        userName:this.userName
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
        expiresIn:process.env.ACCESS_TOKEN_EXPIRY
    }
  )
}
// to generate refresh token
userSchema.methods.refreshTokenGenerator= function(){
  return jwt.sign(
    {
        _id:this._id       // refresh token do not require many payloads it can do the job just by using id 
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
        expiresIn:process.env.REFRESH_TOKEN_EXPIRY
    }
  )
}

export const User =mongoose.model("User",userSchema);