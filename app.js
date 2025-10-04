import express from 'express'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser';
import connectDB from './src/config/db.js';
import authRoute from './src/routes/auth.route.js';
import productRoute from './src/routes/product.route.js';

dotenv.config();

import cloudinary from './src/config/cloudinary.js';
cloudinary;
const app=express();
connectDB();

// app.get("/",(req,res)=>{
//     res.render("home.ejs");
// })
app.set("view engine","ejs");
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true })); 
app.use(express.static("public"));
app.use(authRoute);
app.use(productRoute)

app.listen(3000,()=>{
    console.log('Server is listening on port 3000');
})