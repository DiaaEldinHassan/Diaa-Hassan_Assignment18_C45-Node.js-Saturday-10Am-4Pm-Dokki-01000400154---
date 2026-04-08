import { config } from "dotenv";
import path from "path";

config({ path: path.resolve("./src/config/.env.dev") });

export const env = {
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  REDIS_URL: process.env.REDIS_URL,
  SALT: process.env.SALT,
  JWT_SECRET: process.env.JWT_SECRET,
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY,
};
