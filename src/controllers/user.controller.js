import { asyncHandler } from "../utils/asynchandler.js ";
import { apiErrors } from "../utils/apiErrors.js";
import {User} from  "../models/user.model.js"
import { uploadtoCloudnary } from "../utils/cloudinary.js";
import { log } from "console";
import { ApiResponse } from "../utils/ApiResponse.js";
const registerUser = asyncHandler( async (req,res) =>{
   //get user details from  user from frontend
   // validation -whether it is empty or not 
   //check if user already exists by checking for email and username
   // check whether user gave avatar,image
   // upload to cloudinary, check cloudinary if it has been uploaded 
   //create user object -create entry in DB
   //check from response
   // remove password and refresh token field from response
   //return response
   const {fullname,email,userName,password}=req.body
   console.log("email:",email);

   console.log("body:",req.body);
   
   
    if([fullname,email,userName].some((fields)=> 
    fields?.trim()==="")){
        throw new apiErrors(400,"fullname is required");
    }

    const registeredUser= await User.findOne({
        $or:[{userName},{email}]}
    )
    if(registeredUser){
        throw new apiErrors(409,"user with same credentials already exists")
    }

   const avatarLocalPath= req.files?.avatar[0]?.path
//    const coverImage=req.files?.coverImage[0]?.path

  let coverImage;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length >0) {
         coverImage=req.files.coverImage[0].path;
    }
    console.log("for curiosity:",req.files)
    if(!avatarLocalPath) throw new apiErrors(400,"avatar is required");
    console.log("path:",avatarLocalPath)
    const avatar = await uploadtoCloudnary(avatarLocalPath);
    
    let Image
    if(coverImage){
      Image =await uploadtoCloudnary(coverImage);
    }
    if(!avatar) throw new apiErrors(400,"upload failed");


  const user= await User.create({
           fullname,
           email,
           avatar:avatar.url,
           coverImage:Image?.url || "",
           password,
           userName:userName.toLowerCase()
    })
    console.log("user:",user);
    const userStatus = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    console.log(userStatus);
    if(!userStatus){
        throw new apiErrors(500,"something went wrong while registering the user");
    }
    return res.status(201).json(
        
            new ApiResponse(200,userStatus,"User registered successfully")
        
    )
})


export {
    registerUser,
}