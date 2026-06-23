import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import { createProduct, deleteProduct, getProducts, updateProduct } from "../controller/productController.js";
import { admin, protect } from "../midlleware/authMidlleware.js";

const router = express.Router();

// ensure uploads directory exists and configure multer storage
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: (req, file, cb) => cb(null, uploadDir),
	filename: (req, file, cb) => {
		const ext = path.extname(file.originalname);
		const name = `${Date.now()}${ext}`;
		cb(null, name);
	},
});

const upload = multer({ storage });

// Public product listing for storefront
router.get("/", getProducts);

// Admin actions — accept optional `image` file via multipart/form-data
router.post("/", protect, admin, upload.single("image"), createProduct);
router.put("/:id", protect, admin, upload.single("image"), updateProduct);
router.delete("/:id", protect, admin, deleteProduct);

export default router;
