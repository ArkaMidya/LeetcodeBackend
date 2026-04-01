🚀 AlgoForge Backend


🧠 Overview

AlgoForge Backend powers the core functionality of the AlgoForge coding platform.
It manages users, coding problems, submissions, and integrates with external services for code execution and AI assistance.

🌐 Live API

🔗 Backend URL: https://leetcodebackend-ghpo.onrender.com

⚠️ Notes:

Initial request may be slow (Render cold start)
Code execution may fail if API limits are reached


✨ Features
🔐 JWT-based Authentication (Login / Signup)
🧠 Problem creation & management system
📤 Code submission & evaluation
⚡ Judge0 API integration (multi-language execution)
📊 Submission tracking & history
🎥 Video solution upload support (Cloudinary)
🤖 AI-powered coding assistant
🧩 Redis caching for faster responses
🛡️ Role-based access (Admin / User)
🛠️ Tech Stack
🚀 Node.js
⚡ Express.js
🍃 MongoDB + Mongoose
🔐 JWT Authentication
☁️ Cloudinary
🧠 Redis
🌐 Axios



📦 Key Dependencies
axios
bcrypt
cloudinary
cookie-parser
cors
dotenv
express
jsonwebtoken
mongoose
redis
validator




🔐 Environment Variables

Create a .env file:

PORT=3000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Redis
REDIS_URL=your_redis_url

# Judge0
JUDGE0_API_KEY=your_key

# AI (Gemini)
AI_API_KEY=your_key