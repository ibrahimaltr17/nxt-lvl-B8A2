import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";

const signUpUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.signUpUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);
    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const authController = {
  signUpUser,
  loginUser,
};
