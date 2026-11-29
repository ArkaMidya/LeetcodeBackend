# 🚀 AlgoForge Backend

**AlgoForge** is the backend system of a LeetCode-inspired online coding platform. It provides APIs to manage users, coding problems, code submissions, and execution results while integrating external services for code execution, video storage, caching, and AI-powered assistance.

## 🌐 Live API

**Backend URL:** https://leetcodebackend-ghpo.onrender.com

> **Note:** The backend is hosted on Render. The first request after a period of inactivity may take some time due to the cold start. Code execution availability also depends on Judge0 API limits.

---

## ✨ Key Features

### 🔐 1. Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Secure password hashing.
- Role-based access control (Admin / User).

### 🧠 2. Problem Management
- Create and manage coding problems.
- Store problem descriptions and related information.
- Admin-based problem management.

### 💻 3. Code Submission & Execution
- Submit solutions in multiple programming languages.
- Execute code using the Judge0 API.
- Evaluate submissions against test cases.
- Retrieve execution results and submission status.

### 📊 4. Submission Management
- Track user submissions.
- Maintain submission history.
- Store code execution results.

### 🎥 5. Video Solution Support
- Upload and manage video solutions.
- Cloudinary integration for cloud-based media storage.

### 🤖 6. AI-Powered Coding Assistant
- Gemini API integration.
- AI assistance for coding-related queries.
- Helps users understand and improve their solutions.

### ⚡ 7. Performance Optimization
- Redis caching for faster API responses.
- Axios for communication with external APIs.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime environment |
| Express.js | Backend framework and REST API development |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication and authorization |
| bcrypt | Password hashing |
| Judge0 API | Code compilation and execution |
| Cloudinary | Video and media storage |
| Redis | Caching and performance optimization |
| Gemini API | AI-powered coding assistance |
| Axios | HTTP requests and API communication |

---

## 📦 Key Dependencies

- `express` – Backend framework
- `mongoose` – Database management
- `jsonwebtoken` – JWT authentication
- `bcrypt` – Password hashing
- `axios` – External API requests
- `cloudinary` – Media uploads
- `redis` – Caching
- `cookie-parser` – Cookie handling
- `cors` – Cross-origin resource sharing
- `dotenv` – Environment variable management
- `validator` – Input validation

---

## ⚙️ Getting Started

Follow these steps to run the backend locally.

### 1. Clone the Repository

```bash
git clone <YOUR_BACKEND_REPOSITORY_URL>