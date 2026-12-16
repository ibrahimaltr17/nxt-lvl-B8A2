import { Router, type Request, type Response } from "express";
import { pool } from "../../config/db";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.signUpUser);

export const authRoute= router;