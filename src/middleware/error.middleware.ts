import type { Request, Response, NextFunction } from "express";
import AppError from "../utils/error";

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const isAppError = error instanceof AppError;

  res.status(isAppError ? error.statusCode : 500).json({
    success: false,
    message: isAppError ? error.message : "Internal Server Error",
  });
};

export default globalErrorHandler;