import User from "../model/user.js";
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs";


const generateToken=(id)=>{ 
    return jwt.sign({id},process.env.JWT_SECRET,{
        expiresIn:"30d"
    })

}

const registerUser=async(req,res)=>{
const {name,email,password,role}=req.body
try{
    const userExists=await User.findOne({email})
    if(userExists){
        return res.status(400).json({message:"User already exists"})
    }

    const hashedPassword = await bcrypt.hash(password,8);
    const user=await User.create({
        name,
        email,
        password:hashedPassword,
        role
    })

    
    if(user){
        res.status(201).json({message:"User registered successfully", user:{
            _id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            token:generateToken(user._id)
        }});
    }else{
        res.status(400).json({message:"Invalid user data"})
    }
} catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message ,stack: error.stack });
}
};

const loginUser=async(req,res)=>{
    const {email,password}=req.body 
    try{
        const user=await User.findOne({email}).select("+password")
    if(user && (await user.matchPassword(password))){
        res.status(200).json({message:"Login successful", user:{
            _id:user._id,
            name:user.name, 
            email:user.email,
            role:user.role,
            token:generateToken(user._id)
        }});
    }else{
        res.status(400).json({message:"Invalid email or password"})
    }
    }catch (error) {
        res.status(500).json({ message: error.message ,stack: error.stack });
    }
};

export{
    registerUser,
    loginUser
}