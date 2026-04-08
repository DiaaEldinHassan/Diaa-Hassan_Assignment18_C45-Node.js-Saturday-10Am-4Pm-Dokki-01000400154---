import { createClient } from "redis";
import { env } from "../config/env.config";

export const redisConnection = async (): Promise<void> => {
  try {
    const client = await createClient({ url: env.REDIS_URL as string });
    await client.connect();
    console.log(`Connected to Redis ❤️❤️`);
  } catch (error) {
    console.log(`Error connecting to Redis: ${error}`);
    process.exit(1);
  }
};
