# 🔐 SecureHub API
> Full-stack REST API showcasing Authentication, API Integration, and Professional Error Handling

---

## 📋 Table of Contents
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup)
- [API Documentation](#api-docs)
- [Resume Bullets](#resume)

---

## 🛠 Tech Stack <a name="tech-stack"></a>

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (Mongoose ODM) |
| Authentication | JWT + bcryptjs |
| Validation | express-validator |
| HTTP Client | Axios (with interceptors) |
| External API | OpenWeatherMap API |
| Security | CORS, Rate Limiting |
| Logging | Morgan |

---

## ✨ Features <a name="features"></a>

### 🔑 Authentication
- User registration with hashed passwords (bcrypt, salt rounds: 10)
- JWT token generation and verification
- Role-based access control (user / admin)
- Protected route middleware
- Input validation with express-validator

### 🌐 API Integration
- OpenWeatherMap API integration via Axios
- Request/Response interceptors for logging and error transformation
- Configured Axios instance with timeout and default params
- Clean data transformation layer

### 🏗 Professional Structure
- MVC architecture (Models, Views/Controllers, Routes)
- Separation of concerns (config, middleware, utils)
- Environment-based configuration (.env)

### 🛡 Error Handling
- Custom `AppError` class with status codes
- Global error handler middleware
- MongoDB error mapping (duplicate key, validation, cast errors)
- JWT error handling
- Rate limiting against brute force
- Development vs Production error responses

---

## 📁 Project Structure <a name="project-structure"></a>

```
securehub/
├── server.js                 # Entry point — Express app setup
├── package.json
├── .env.example              # Environment variables template
│
├── config/
│   └── db.js                 # MongoDB connection
│
├── models/
│   └── User.js               # User schema, password hashing, JWT generation
│
├── controllers/
│   ├── authController.js     # Register, Login, Profile logic
│   └── weatherController.js  # Current weather, Forecast logic
│
├── routes/
│   ├── authRoutes.js         # /api/auth/* with validation rules
│   └── weatherRoutes.js      # /api/weather/* (all protected)
│
├── middleware/
│   ├── auth.js               # JWT protect + authorize middleware
│   └── errorHandler.js       # AppError class + global handler + 404
│
└── utils/
    └── apiHelper.js          # Axios instance, interceptors, API functions
```

---

## 🚀 Setup & Installation <a name="setup"></a>

### Prerequisites
- Node.js v16+ → [Download](https://nodejs.org)
- MongoDB Atlas free cluster → [Sign up](https://www.mongodb.com/atlas)
- OpenWeatherMap free API key → [Sign up](https://openweathermap.org/api)

### Steps

```bash
# 1. Clone / download this project
cd securehub

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Now edit .env and fill in your MONGO_URI, JWT_SECRET, OPENWEATHER_API_KEY

# 4. Run in development mode (auto-restarts on changes)
npm run dev

# 5. Server starts at:
# http://localhost:5000
```

---

## 📖 API Documentation <a name="api-docs"></a>

### Auth Endpoints

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "pass123"
}

Response 201:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "user" }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "pass123"
}
```

#### Get Profile (Protected)
```
GET /api/auth/profile
Authorization: Bearer <your_jwt_token>
```

### Weather Endpoints (All Protected)

#### Current Weather
```
GET /api/weather/current?city=London
Authorization: Bearer <your_jwt_token>

Response 200:
{
  "success": true,
  "data": {
    "city": "London",
    "country": "GB",
    "temperature": { "current": 15, "feelsLike": 13, "unit": "°C" },
    "humidity": 78,
    "description": "light rain"
  }
}
```

#### 5-Day Forecast
```
GET /api/weather/forecast?city=London
Authorization: Bearer <your_jwt_token>
```

### Error Response Format
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

## 📝 Resume Bullets <a name="resume"></a>

**Project Title:** SecureHub REST API | Node.js, Express.js, MongoDB

**Bullet Points:**
- Built a production-grade REST API with JWT authentication, bcrypt password hashing, and role-based access control using Node.js and Express.js
- Integrated OpenWeatherMap third-party API using a configured Axios instance with request/response interceptors for centralized logging and error handling
- Implemented a global error handling architecture using a custom AppError class that maps MongoDB, JWT, and validation errors into consistent HTTP responses
- Designed MVC project structure with middleware pipeline including authentication guards, input validation (express-validator), and rate limiting against brute-force attacks

**Skills Demonstrated:** Node.js · Express.js · MongoDB · Mongoose · JWT · bcrypt · REST API Design · Axios · MVC Architecture · Middleware · Error Handling · API Integration

---

## 🔒 Security Best Practices Used
- Passwords are **never stored in plain text** (bcrypt hash)
- Passwords are **never returned** in API responses (`.select("-password")`)
- Generic error messages prevent **email enumeration** attacks
- Rate limiting prevents **brute-force** attacks
- JWT tokens are **verified on every protected request**
- Environment variables used for all **secrets and credentials**
