import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import type { Role } from "../utils/types";
import AppError from "../utils/error";

const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization?.trim() || "";

      const accessToken = header.startsWith("Bearer ")
        ? header.slice(7).trim()
        : header;

      if (!accessToken) {
        throw new AppError(401, "Unauthorized access");
      }

      const decoded = jwt.verify(accessToken, config.jwt_token);

      if (
        typeof decoded === "string" ||
        typeof decoded.id !== "number" ||
        !Number.isInteger(decoded.id) ||
        decoded.id <= 0 ||
        (decoded.role !== "attendee" && decoded.role !== "organizer")
      ) {
        throw new AppError(401, "Invalid token");
      }

      if (roles.length && !roles.includes(decoded.role)) {
        throw new AppError(403, "Forbidden");
      }

      req.user = { id: decoded.id, role: decoded.role };
      next();
    } catch (error) {
      if (error instanceof AppError) return next(error);
      return next(new AppError(401, "Invalid or expired token"));
    }
  };
};

export default auth;