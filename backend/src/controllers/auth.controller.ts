import { Request, Response } from "express";
import { IUserDocument } from "../models/User";
import * as authService from "../services/auth.service";
import {
  getGoogleAuthUrl,
  getGoogleCallbackRedirectUrl,
  handleGoogleCallback,
  isGoogleConfigured,
} from "../services/google.service";
import { asyncHandler } from "../middlewares/asyncHandler";
import { logger } from "../utils/logger";

const formatUser = (user: IUserDocument) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  isActive: user.isActive,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerTeacher = asyncHandler(async (req, res) => {
  const { name, email, password, profileImage } = req.body;

  const result = await authService.registerTeacher({
    name,
    email,
    password,
    profileImage,
  });

  res.status(201).json({
    success: true,
    message: "Teacher registered successfully",
    data: {
      user: formatUser(result.user),
      token: result.token,
    },
  });
});

export const registerCandidate = asyncHandler(async (req, res) => {
  const { name, email, password, profileImage } = req.body;

  const result = await authService.registerCandidate({
    name,
    email,
    password,
    profileImage,
  });

  res.status(201).json({
    success: true,
    message: "Candidate registered successfully",
    data: {
      user: formatUser(result.user),
      token: result.token,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({ email, password });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: formatUser(result.user),
      token: result.token,
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user!.userId);

  res.status(200).json({
    success: true,
    data: {
      user: formatUser(user),
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  await authService.logout();

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export const googleAuth = asyncHandler(async (_req, res) => {
  if (!isGoogleConfigured()) {
    res.status(503).json({
      success: false,
      message:
        "Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.",
    });
    return;
  }

  const url = getGoogleAuthUrl();
  res.redirect(url);
});

export const googleCallback = asyncHandler(async (req, res) => {
  const code = typeof req.query.code === "string" ? req.query.code : undefined;
  const oauthError =
    typeof req.query.error === "string" ? req.query.error : undefined;

  if (oauthError) {
    logger.warn("Google OAuth denied by user", { error: oauthError });
    res.redirect(
      getGoogleCallbackRedirectUrl(undefined, "Google sign-in was cancelled or denied")
    );
    return;
  }

  try {
    const result = await handleGoogleCallback(code ?? "");
    res.redirect(getGoogleCallbackRedirectUrl(result.token));
  } catch (error) {
    logger.error("Google OAuth callback failed", {
      error: error instanceof Error ? error.message : "unknown",
    });

    const message =
      error instanceof Error ? error.message : "Google sign-in failed";

    res.redirect(getGoogleCallbackRedirectUrl(undefined, message));
  }
});
