import bcrypt from "bcryptjs";
import { authRepository } from "./auth.repository";
import AppError from "../../utils/error";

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

export const authService = {
  signUpUserIntoDB,
};
