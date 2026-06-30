import { Request, Response, NextFunction } from "express";
import { UserRole } from "../types/enums";
import { AppError } from "../utils/AppError";
import { verifyToken, JwtPayload } from "../utils/jwt";
import { getCurrentUser } from "../services/auth.service";

export interface AuthenticatedUser extends JwtPayload {
  id: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

const extractBearerToken = (authHeader?: string): string | null => {
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  return token || null;
};

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractBearerToken(req.headers.authorization);

    if (!token) {
      throw new AppError("Authentication required", 401);
    }

    const decoded = verifyToken(token);
    const user = await getCurrentUser(decoded.userId);

    req.user = {
      ...decoded,
      id: decoded.userId,
    };

    if (user.role !== decoded.role) {
      throw new AppError("Invalid token", 401);
    }

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError("Invalid or expired token", 401));
  }
};

export const authorize =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError("You do not have permission to access this resource", 403));
      return;
    }

    next();
  };
