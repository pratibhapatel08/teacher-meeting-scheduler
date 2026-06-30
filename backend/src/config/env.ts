import dotenv from "dotenv";

dotenv.config();

const NODE_ENV_VALUES = ["development", "production", "test"] as const;

export type NodeEnv = (typeof NODE_ENV_VALUES)[number];

export interface GoogleConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  frontendUrl: string;
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
  authWindowMs: number;
  authMax: number;
}

export interface EnvConfig {
  nodeEnv: NodeEnv;
  port: number;
  mongodbUri: string;
  corsOrigin: string;
  corsOrigins: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  google: GoogleConfig | null;
  swaggerEnabled: boolean;
  trustProxy: boolean;
  rateLimit: RateLimitConfig;
}

const getRequiredEnv = (key: string): string => {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

const parsePort = (value: string): number => {
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${value}. Must be an integer between 1 and 65535.`);
  }

  return port;
};

const parseNodeEnv = (value: string): NodeEnv => {
  if (!NODE_ENV_VALUES.includes(value as NodeEnv)) {
    throw new Error(
      `Invalid NODE_ENV value: ${value}. Must be one of: ${NODE_ENV_VALUES.join(", ")}`
    );
  }

  return value as NodeEnv;
};

const parsePositiveInt = (value: string | undefined, fallback: number): number => {
  if (!value?.trim()) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`Invalid numeric environment value: ${value}`);
  }

  return parsed;
};

const parseBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value.trim() === "") {
    return fallback;
  }

  return ["true", "1", "yes"].includes(value.trim().toLowerCase());
};

const parseCorsOrigins = (value: string): { primary: string; origins: string[] } => {
  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    return { primary: "http://localhost:3000", origins: ["http://localhost:3000"] };
  }

  return { primary: origins[0], origins };
};

const parseGoogleConfig = (): GoogleConfig | null => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();
  const frontendUrl =
    process.env.GOOGLE_FRONTEND_URL?.trim() ||
    process.env.CORS_ORIGIN?.trim()?.split(",")[0] ||
    "http://localhost:3000";

  if (!clientId && !clientSecret && !redirectUri) {
    return null;
  }

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "Google OAuth requires GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI"
    );
  }

  return { clientId, clientSecret, redirectUri, frontendUrl };
};

const validateJwtSecret = (secret: string, nodeEnv: NodeEnv): void => {
  if (nodeEnv !== "production") {
    return;
  }

  if (secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }

  if (secret === "your_jwt_secret_here") {
    throw new Error("JWT_SECRET must be changed from the default example value");
  }
};

const validateEnv = (): EnvConfig => {
  const nodeEnv = parseNodeEnv(process.env.NODE_ENV ?? "development");
  const port = parsePort(process.env.PORT ?? "5000");
  const mongodbUri = getRequiredEnv("MONGODB_URI");
  const cors = parseCorsOrigins(process.env.CORS_ORIGIN?.trim() || "http://localhost:3000");
  const jwtSecret = getRequiredEnv("JWT_SECRET");
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN?.trim() || "7d";

  validateJwtSecret(jwtSecret, nodeEnv);

  const isProduction = nodeEnv === "production";

  return {
    nodeEnv,
    port,
    mongodbUri,
    corsOrigin: cors.primary,
    corsOrigins: cors.origins,
    jwtSecret,
    jwtExpiresIn,
    google: parseGoogleConfig(),
    swaggerEnabled: parseBoolean(process.env.SWAGGER_ENABLED, !isProduction),
    trustProxy: parseBoolean(process.env.TRUST_PROXY, isProduction),
    rateLimit: {
      windowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
      max: parsePositiveInt(
        process.env.RATE_LIMIT_MAX,
        isProduction ? 300 : 1000
      ),
      authWindowMs: parsePositiveInt(
        process.env.AUTH_RATE_LIMIT_WINDOW_MS,
        15 * 60 * 1000
      ),
      authMax: parsePositiveInt(process.env.AUTH_RATE_LIMIT_MAX, 20),
    },
  };
};

export const env = validateEnv();
