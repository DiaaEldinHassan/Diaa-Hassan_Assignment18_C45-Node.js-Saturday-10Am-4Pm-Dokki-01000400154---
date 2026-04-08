import { dbConnection, redisConnection } from "./DB";
import express from "express";
import type { Express } from "express";
import { globalErrorHandler } from "./middleware";
import { env } from "./config/env.config";
import { auth } from "./modules/";

export async function bootstrap(): Promise<void> {
  // DB Connection
  await dbConnection();
  await redisConnection();
  // Express Application
  const app: Express = express();
  // File Parser
  app.use(express.json());
  // Routing
  app.use("/auth",auth);
  // Middlewares
  app.use(globalErrorHandler);
  // Server Listener
  app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT} 🚀🚀`);
  });
}
