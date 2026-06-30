import bcrypt from "bcrypt";
import { User, IUserDocument } from "../models/User";
import { UserRole } from "../types/enums";
import { AppError } from "../utils/AppError";
import { handleMongooseError } from "../utils/handleMongooseError";
import { signToken } from "../utils/jwt";

const SALT_ROUNDS = 12;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  profileImage?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: IUserDocument;
  token: string;
}

const validateRegisterInput = (input: RegisterInput): void => {
  const name = input.name?.trim();
  const email = input.email?.trim().toLowerCase();
  const password = input.password;

  if (!name) {
    throw new AppError("Name is required", 400);
  }

  if (name.length > 100) {
    throw new AppError("Name cannot exceed 100 characters", 400);
  }

  if (!email) {
    throw new AppError("Email is required", 400);
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }

  if (!password) {
    throw new AppError("Password is required", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }
};

const validateLoginInput = (input: LoginInput): void => {
  const email = input.email?.trim().toLowerCase();
  const password = input.password;

  if (!email) {
    throw new AppError("Email is required", 400);
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }

  if (!password) {
    throw new AppError("Password is required", 400);
  }
};

const buildAuthResult = (user: IUserDocument): AuthResult => {
  const token = signToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  return { user, token };
};

export { buildAuthResult };

export const registerTeacher = async (
  input: RegisterInput
): Promise<AuthResult> => {
  return registerUser(input, UserRole.Teacher);
};

export const registerCandidate = async (
  input: RegisterInput
): Promise<AuthResult> => {
  return registerUser(input, UserRole.Candidate);
};

const registerUser = async (
  input: RegisterInput,
  role: UserRole
): Promise<AuthResult> => {
  validateRegisterInput(input);

  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  try {
    const user = await User.create({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: hashedPassword,
      role,
      profileImage: input.profileImage?.trim(),
    });

    return buildAuthResult(user);
  } catch (error) {
    return handleMongooseError(error, "Email already exists");
  }
};

export const login = async (input: LoginInput): Promise<AuthResult> => {
  validateLoginInput(input);

  const email = input.email.trim().toLowerCase();

  const user = await User.findOne({ email }).select("+password");

  if (!user || !user.password) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated", 403);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  user.lastLogin = new Date();
  await user.save();

  user.password = undefined;

  return buildAuthResult(user);
};

export const getCurrentUser = async (
  userId: string
): Promise<IUserDocument> => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated", 403);
  }

  return user;
};

export const logout = async (): Promise<void> => {
  return;
};
