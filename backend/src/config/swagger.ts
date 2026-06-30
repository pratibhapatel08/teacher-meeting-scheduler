import fs from "fs";
import path from "path";
import { Application, Router } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { env } from "./env";

const swaggerDocsDir = path.resolve(__dirname, "..", "docs", "swagger");
const docExtension = __filename.endsWith(".ts") ? "ts" : "js";

const getSwaggerApiFiles = (): string[] => {
  if (!fs.existsSync(swaggerDocsDir)) {
    return [];
  }

  return fs
    .readdirSync(swaggerDocsDir)
    .filter((file) => file.endsWith(`.${docExtension}`))
    .map((file) => path.join(swaggerDocsDir, file));
};

const swaggerDefinition = {
  openapi: "3.0.3",
  info: {
    title: "Teacher Meeting Scheduler API",
    version: "1.0.0",
    description:
      "Enterprise-grade REST API for scheduling teacher meetings, managing candidates, tracking attendance, generating reports, and handling notifications. Includes Google OAuth, Calendar, and Meet integration.",
    contact: {
      name: "API Support",
    },
    license: {
      name: "ISC",
    },
  },
  servers: [
    {
      url: `http://localhost:${env.port}/api`,
      description: "Local development server",
    },
  ],
  tags: [
    {
      name: "Authentication",
      description: "User registration, login, JWT session, and Google OAuth",
    },
    {
      name: "Meetings",
      description: "Meeting CRUD operations for teachers",
    },
    {
      name: "Candidates",
      description:
        "Candidate registration (POST /auth/register/candidate) and attendance lookup",
    },
    {
      name: "Attendance",
      description: "Meeting join/leave and attendance records",
    },
    {
      name: "Reports",
      description: "Analytics dashboards and export endpoints",
    },
    {
      name: "Notifications",
      description: "In-app notification center",
    },
  ],
};

const swaggerOptions: swaggerJsdoc.Options = {
  definition: swaggerDefinition,
  apis: getSwaggerApiFiles(),
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);

export const setupSwagger = (app: Application): void => {
  if (!env.swaggerEnabled) {
    return;
  }

  const router = Router();

  router.use((_req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
    );
    next();
  });

  router.use(
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: "TMS API Documentation",
      customCss: ".swagger-ui .topbar { display: none }",
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        tagsSorter: "alpha",
        operationsSorter: "alpha",
      },
    })
  );

  app.use("/api/docs", router);
};
