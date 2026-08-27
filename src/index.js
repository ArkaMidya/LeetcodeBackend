const express = require("express");
const app = express();
require("dotenv").config();
const main = require("./config/db");
const cookieParser = require("cookie-parser");
const authRouter = require("./Routes/userAuth");
const { redisC } = require("./config/redis");
const problemRouter = require("./Routes/problemCreator");
const submitRouter = require("./Routes/submit");
const chatRouter=require("./Routes/chatRouter");
const videoRouter=require("./Routes/videoRouter")
const cors = require("cors");

const normalizeOrigin = (value) => {
  if (!value || typeof value !== "string") return "";
  return value.replace(/\/$/, "");
};

const allowedOrigins = [
  "http://localhost:5173",
  "https://algoforge-front.vercel.app",
  "https://www.algoforge-front.vercel.app",
  process.env.FRONTEND_URL,
]
  .map(normalizeOrigin)
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests and whitelisted browser origins.
    const normalizedOrigin = normalizeOrigin(origin);
    const isLocalhostDevOrigin = /^https?:\/\/localhost:\d+$/.test(
      normalizedOrigin
    );

    if (!origin || allowedOrigins.includes(normalizedOrigin) || isLocalhostDevOrigin) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(cookieParser());
app.use("/user", authRouter);
app.use("/problem", problemRouter);
app.use("/submission", submitRouter);
app.use("/chat",chatRouter);
app.use("/video",videoRouter);
const run = async () => {
  try {
    await main();
    try {
      await redisC();
    } catch (err) {
      console.log("Redis unavailable: " + err.message);
    }
    console.log("All the server is connected");
    const PORT=process.env.PORT||3000;
    app.listen(PORT, () => {
      console.log("Server is running at Port : " + PORT);
    });
  } catch (err) {
    console.log("Error: " + err.message);
  }
};
run();
