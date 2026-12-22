import bcrypt from "bcryptjs";
import { authRepository } from "./auth.repository";
import AppError from "../../utils/error";
import { pool } from "../../config/db";
import jwt from "jsonwebtoken";
import config from "../../config/env";
import type { IUser } from "./auth.interface";


const signUpUserIntoDB = async (payLoad: any) => {
  const { name, email, password, role } = payLoad;

  if (!name || !email || !password) {
    throw new AppError(400, "Name, email and password are required");
  }

  if (role !== undefined && !["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  const isUserExists = await authRepository.isUserExists(email);

  if (isUserExists) {
    throw new AppError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const userData = {
    name,
    email,
    password: hashedPassword,
    role,
  };

  const result = await authRepository.signUpUserIntoDB(userData);

  return result;
};


const loginUserIntoDB = async (payLoad: {
  email: string;
  password: string;
}) => {
  const { email, password } = payLoad;

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  // Find user
  const user = await authRepository.loginUserIntoDB(email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  // Compare password
  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  // JWT payload
  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  // Generate tokens
  const accessToken = jwt.sign(jwtPayload, config.jwt_token, {
    expiresIn: "7d"});


  // Exclude password
  const userData = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return {
    token: accessToken,
    user: userData,
  };
};


export const authService = {
  signUpUserIntoDB,
  loginUserIntoDB,
};
