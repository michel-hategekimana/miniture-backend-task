import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import connectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"


const app=express()
dotenv.config()


app.use(express.json())
app.use(cors())

app.use("/api/auth",authRoutes)



const port=process.env.PORT 

app.get("/",(req,res)=>{
    res.send("miniture System API is running...")
})
connectDB()

app.listen(port,()=>{
    console.log(`server is running on port ${port}`)
})
