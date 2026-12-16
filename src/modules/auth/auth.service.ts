import bcrypt from "bcryptjs";
import { authRepository } from './auth.repository';

const signUpUserIntoDB = async (payLoad: any) => {
  const { name, email, password, role } = payLoad;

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
