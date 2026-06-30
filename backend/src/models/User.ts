import { Schema, model, Document, Types } from "mongoose";
import { UserRole } from "../types/enums";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export interface IUser {
  name: string;
  email: string;
  googleId?: string;
  googleRefreshToken?: string;
  password?: string;
  role: UserRole;
  profileImage?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, "Please provide a valid email address"],
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
      trim: true,
    },
    googleRefreshToken: {
      type: String,
      select: false,
    },
    password: {
      type: String,
      select: false,
      minlength: [8, "Password must be at least 8 characters"],
    },
    role: {
      type: String,
      enum: {
        values: Object.values(UserRole),
        message: "{VALUE} is not a valid role",
      },
      required: [true, "Role is required"],
    },
    profileImage: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.googleRefreshToken;
        return ret;
      },
    },
  }
);

userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ role: 1, isActive: 1 });

export const User = model<IUser>("User", userSchema);
