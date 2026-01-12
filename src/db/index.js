import mongoose from 'mongoose';
import { DB_Name } from '../constants.js';


const connectDB=async()=>{
    try{
        const connectioninstance=await mongoose.connect(`${process.env.DB_URI}/${DB_Name}`)
        console.log(`MongoDB connected!!DB HOST:${connectioninstance.connection.host}`)
    }catch(error){
        console.log("mongodb connection failed:",error);
        process.exit(1);
    }
}
export default connectDB