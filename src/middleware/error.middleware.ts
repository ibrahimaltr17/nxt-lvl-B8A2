import type {
  Request,
  Response,
  NextFunction,
} from "express";

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
};

export default globalErrorHandler;