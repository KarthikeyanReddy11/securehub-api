// ============================================
//   routes/authRoutes.js - Authentication Routes
// ============================================

const express = require("express");
const { body } = require("express-validator");

const {
  register,
  login,
  getProfile,
  updateProfile,
} = require("../controllers/authController");

const { protect } = require("../middleware/auth");

const router = express.Router();

// ─── Validation Rules ─────────────────────────────────────────────────

const registerValidation = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2, max: 50 }).withMessage("Name must be 2-50 characters"),

  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please enter a valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
    .matches(/\d/).withMessage("Password must contain at least one number"),
];

const loginValidation = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please enter a valid email"),

  body("password")
    .notEmpty().withMessage("Password is required"),
];

// ─── Routes ───────────────────────────────────────────────────────────

// Public Routes (no auth needed)
router.post("/register", registerValidation, register);
router.post("/login", loginValidation, login);

// Protected Routes (JWT required)
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

module.exports = router;

/*
  API ENDPOINTS SUMMARY:
  ─────────────────────────────────────────────
  POST   /api/auth/register   → Register new user
  POST   /api/auth/login      → Login & get JWT token
  GET    /api/auth/profile    → Get my profile (Private)
  PUT    /api/auth/profile    → Update my profile (Private)
*/
