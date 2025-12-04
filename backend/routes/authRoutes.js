import express from "express";
import authController from "../controllers/authController.js";

const router = express.Router();

// Kada stigne POST zahtev na /api/auth/login, poziva se authController.login funkcija
router.post("/login", authController.login);

export default router;
