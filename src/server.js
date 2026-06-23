import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import multer from "multer"
import path from "path"
import fs from "fs"
import connectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import adminRoutes from "./routes/adminRoutes.js"
import productRoutes from "./routes/productRoutes.js"
import { protect, admin } from "./midlleware/authMidlleware.js"


const app = express()
dotenv.config()

const uploadDir = path.join(process.cwd(), "uploads")
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const name = `${Date.now()}${ext}`
    cb(null, name)
  },
})

const upload = multer({ storage })

app.use(express.json())
app.use(cors())
app.use("/uploads", express.static(uploadDir))

app.use("/api/auth", authRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/products", productRoutes)

app.post("/api/upload", protect, admin, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" })
  }

  const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`
  const url = `${serverUrl}/uploads/${req.file.filename}`

  return res.status(201).json({ url })
})



const port=process.env.PORT 

app.get("/",(req,res)=>{
    res.send("miniture System API is running...")
})
connectDB()

app.listen(port,()=>{
    console.log(`server is running on port ${port}`)
})
