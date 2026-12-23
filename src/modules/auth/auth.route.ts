import { Router, type NextFunction } from "express";
import { authController } from "./auth.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.post("/signup", authController.signUpUser);
router.post("/login", authController.loginUser);


export const authRoute = router;