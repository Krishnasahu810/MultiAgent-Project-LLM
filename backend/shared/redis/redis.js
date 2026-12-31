import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL must be set to the Upstash Redis connection URL.");
}

const parsedRedisUrl = new URL(redisUrl);

if (!["redis:", "rediss:"].includes(parsedRedisUrl.protocol)) {
  throw new Error("REDIS_URL must use the redis:// or rediss:// protocol.");
}

const redis = new Redis(redisUrl);

redis.on("connect", () => {
  console.log("✅ Redis Connected");
});




export default redis;