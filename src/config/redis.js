const redis = require("redis");
const redisClient = redis.createClient({
    username: 'default',
    password: process.env.REDIS_KEY,
    socket: {
        host: 'redis-12667.c266.us-east-1-3.ec2.cloud.redislabs.com',
        port: 12667,
        reconnectStrategy: (retries) =>
            retries >= 3 ? new Error('Redis unavailable') : Math.min(retries * 100, 1000)
    }
});
async function redisC() {
 redisClient.on("error", (err) => console.log("Redis Client Error", err));
  await redisClient.connect();
}
module.exports = {redisC,redisClient};
