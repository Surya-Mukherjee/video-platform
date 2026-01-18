
import { v2 as cloudinary } from 'cloudinary';
import fs from "fs"



 cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET
    });

    // to upload file

    const uploadtoCloudnary= async(localpath) =>{
        try {
            const response= await cloudinary.uploader.upload(localpath,{
                resource_type:"auto"
            })
            console.log("uploaded")
            // console.log("file uploaded successfully:",response)
            fs.unlinkSync(localpath)
            return response
        } catch (error) {
            console.log("file deleted")
            fs.unlinkSync(localpath)// to remove the localpath in case the file uploading fails 
            return null
        }
    }

    export {uploadtoCloudnary}