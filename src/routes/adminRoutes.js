import express from "express";
import { getDashboardStats } from "../controller/adminController.js";
import { admin, protect } from "../midlleware/authMidlleware.js";

const router = express.Router();

router.get("/dashboard", protect, admin, getDashboardStats);

export default router;
