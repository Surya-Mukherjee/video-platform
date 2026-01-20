import { apiErrors } from '../utils/apiErrors.js';
import { asyncHandler } from '../utils/asynchandler.js'
 import jwt from 'jsonwebtoken';
 import { User } from '../models/user.model.js';
export const verifyJWT= asyncHandler(async(req,_,next)=>{
  
    console.log("cookies",req.cookies)
      const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","");
     
      if(!token){
        
          throw new apiErrors(401,"invalid token")
           console.log(1)
      }
     
      const decode= await jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
      
  
       const user=await User.findById(decode?._id).select(" -password -refreshToken")
       if(!user){
          throw new apiErrors(401,"invalid access token1")
       }
  
       req.user=user
       next()
 

})