const express=require('express');
const mongoose=require('mongoose');
const dotenv=require('dotenv');
dotenv.config();
const bcrypt =require('bcrypt');
const jwt=require('jsonwebtoken');
const nodemailer=require('nodemailer');
const { title } = require('process');
const cors=require('cors')
const app=express();
const port=process.env.PORT || 3000
app.use(express.json());
app.use(cors());





//Db setup
async function connection(){
  await  mongoose.connect(process.env.MONGODBURL)
}

//schema
let productschema=new mongoose.Schema({
    name:{
     type:String,
     required:true
    },
    price:{
     type:Number,
     required:true
    },
    image:{
     type:String,
     required:true
    }
})
let productmodel=mongoose.model('products',productschema)

// user models
let userschema=new mongoose.Schema({
    username:{
       type:String,
       required:true,
       unique:true
    },
    password:{
       type:String,
       required:true,
       unique:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    }
})
let usermodel=mongoose.model('users',userschema)
async function hashing(){
    let password="mahesh@123"
let finalpassword=await bcrypt.hash(password,2)
console.log(finalpassword)
}
hashing();


//api---> user registration
app.post('/register',async function(req,res){
    try {
        const {username,password,email}=req.body;
        let user=await usermodel.findOne({username})
        if(user) return res.json({message:"User Already exists"})

    
        let hashpassword=await bcrypt.hash(password,5)

        let finaluser=usermodel({username,password:hashpassword,email})
        await finaluser.save()
        let transport = nodemailer.createTransport({
            service: 'gmail',
            auth:{
                user:"chrohankumar8504@getMaxListeners.com",
                pass: process.env.GMAILPASS
            }
        });
        let mailoptions = {
            from: 'chrohankumar8504@gmail.com',
            to: mail,
            subject: 'Registration Successfull',
            html:`<p>Registration Successfull ! Welcome ${username}</p>`
        };
        await WebTransportError.sendMail(mailoptions);
        res.json({message:"Registration Successfull"})

        res.status(201).json({
            message:"Registration Successfull."
        })
    } catch (error) {
        res.json({
            error:error.message
        })
    }
})






app.get('/status',function(req,res){
 res.json({
    status:"Active"
 })
})

//api-insert products in db

app.post('/products',async function(req,res){
   try {
    const {name,price,image}=req.body
    let product=  productmodel({name,price,image})
    await product.save()
    res.status(201).json({
        message:"product is added📱"
    })
   } catch (error) {
    res.json({
        error:error.message
    })
   }
})



//api-fetch all products
app.get('/products',async function(req,res){
   try {
   let product=await productmodel.find()
   res.status(200).json({product});
   } catch (error) {
    res.json({
        error:error.message
    })
   }
})

//api--->login
app.post('/login',async function(req,res){
    try {
       const {username,password}=req.body;
       let user=await usermodel.findOne({username}) 
       if (!user) return res.status(404).json({message:"User not found"})
       // check the password
       let checkpassword=bcrypt.compare(password,user.password)
       if(!checkpassword) return res.status(403).json({message:"Invalid credentials"})
       let token=jwt.sign({useid:user._id},process.env.SECRET,{expiresIn:'1hr'})
       if(!token) return res.json('Token required');
       res.status(201).json({
        message:"Login succesful",
        token
       })
    } catch (error) {
        res.status(500).json({
            error:error.message
        })
    }
})




app.listen(port,function(){
    console.log(`the server is running on ${port}`)
    connection();
})