import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import apiRouter from "./routes/index.js";

/**
 * Create and configure the Express application without binding a port so it can
 * run both as a traditional Node server (`server.js`) and as a Vercel serverless
 * function (`api/index.js`).
 */
export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  const corsOptions = {
    origin(origin, callback) {
      if (!origin || env.clientUrls.includes("*") || env.clientUrls.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  };

  app.use(cors(corsOptions));
  app.options("*", cors(corsOptions));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.get("/", (_req, res) => {
    res.status(200).json({
      status: "ok",
      message: "Library Management System API is running.",
      health: "/api/health",
    });
  });

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
