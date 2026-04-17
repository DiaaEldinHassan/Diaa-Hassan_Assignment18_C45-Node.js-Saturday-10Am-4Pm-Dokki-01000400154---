import { dbConnection, redisConnection } from "./DB";
import express from "express";
import type { Express } from "express";
import cors from "cors";
import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";
import helmet from "helmet";
import { globalErrorHandler } from "./middleware";
import { env } from "./config/env.config";
import { auth, users } from "./modules/";

export async function bootstrap(): Promise<void> {
  // DB Connection
  await dbConnection();
  await redisConnection();
  // Express Application
  const app: Express = express();
  // File Parser
  app.use(express.json());
  // CORS
  const allowedOrigins = [env.ORIGIN, "http://localhost:5173"].filter(Boolean);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`CORS origin denied: ${origin}`));
        }
      },
      credentials: true,
    }),
  );
  // URL-encoded Parser
  app.use(express.urlencoded({ extended: true }));
  // Rate-Limiter
  const rateLimiter: RateLimitRequestHandler = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    ipv6Subnet: 56, 
    message:"Too Many Tries, Please Try Again After 15 Minutes",
  });
  // Helmet
  app.use(helmet());
  // Rate Limiter
  app.use(rateLimiter);
  // Routing
  app.use("/auth", auth);
  app.use("/users", users);
  // Middlewares
  app.use(globalErrorHandler);
  // Server Listener
  app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT} 🚀🚀`);
  });
}
