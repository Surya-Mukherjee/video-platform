import { asyncHandler } from "../utils/asynchandler.js ";
import { apiErrors } from "../utils/apiErrors.js";
import {User} from  "../models/user.model.js"
import { uploadtoCloudnary } from "../utils/cloudinary.js";
import jwt from 'jwt'
import { ApiResponse } from "../utils/ApiResponse.js";

const generateAccessAndRefreshTokens=async(userId)=>{
    try{
       const user= await User.findById(userId)
      const accessToken= user.accessTokenGenerator()
      const refreshToken= user.refreshTokenGenerator()
       
      user.refreshToken=refreshToken
      await user.save({validateBeforeSave:false})//save method available to document not to the model 

      return {accessToken,refreshToken}
    }catch(error){
        throw new apiErrors(501,"something went wrong")
    }
}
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

const login =asyncHandler(async(req,res)=>{
    const {userName,email,password} =req.body // data will come from body
    
    if (!userName && !email) {
        throw new apiErrors(401," username or password  required")
    }

   const user= await User.findOne({
        $or:[{userName},{email}]
    })

    if(!user){
                throw new apiErrors(401," user is not present")
    }
    //password check
  const validpassword= await user.isPasswordCorrect(password)

  if(!validpassword){
    throw new apiErrors(401,"password invalid. ")
  }
   const {accessToken,refreshToken}= await generateAccessAndRefreshTokens(user._id)

   const loggedIn = await User.findById(user._id).select(" -password  -refreshToken")

   const options={
    httpOnly:true,
    secure:true  // httponly and secure ensures the cookie is only modifiable through server
   }

   return res
   .status(200)
   .cookie("accessToken",accessToken,options)
   .cookie("refreshToken",refreshToken,options)
   .json(
       new ApiResponse(200,{
        user:loggedIn,accessToken,refreshToken
       }),"user is looged in ")
    
    })

    const logout=asyncHandler(async(req,res)=>{
          const userid= req.user._id
         await User.findByIdAndUpdate(
             userid,
            {
                $set:{refreshToken:undefined}
            },
            {
                new:true
            }
          )

          const options={
    httpOnly:true,
    secure:true      // httponly and secure ensures the cookie is only modifiable through server
   }


    return res
    .status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(
        new ApiResponse(
            200,{},"user logged out"
        )
    )
    })

    const refreshAccessToken=asyncHandler(async(req,res)=>{
    const incomingToken=req.cookies.refreshToken ||req.body.refreshToken


    if(!incomingToken){
        throw new apiErrors(401,"unauthorized request");
    }

    const decodedRefreshToken= jwt.verify(incomingToken,process.env.REFRESH_TOKEN_SECRET);

    if(!decodedRefreshToken){
        throw new apiErrors(401,"invalid token")
    }

        const options={
    httpOnly:true,
    secure:true     
   }
    const user= await User.findById(decodedRefreshToken?._id)
    if(!user){
        throw new apiErrors(401,"invalid user")
    }
    if(incomingToken!==user.refreshToken){
        throw new apiErrors(401,"refresh token  is invalid or used")
    }

    const{accesstoken,refreshtoken}=generateAccessAndRefreshTokens(user._id)

   res.status(200).cookie("accessToken",accesstoken,options).cookie("refreshToken",refreshToken,options).json(new ApiResponse(200,{accesstoken,refreshToken:refreshtoken},"access token refreshed"))


})
export {
    registerUser,
    login,logout,refreshAccessToken
}