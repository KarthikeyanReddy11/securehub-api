// ============================================
//   controllers/authController.js
//   Handles: Register, Login, Get Profile
// ============================================

const { validationResult } = require("express-validator");
const User = require("../models/User");
const { AppError } = require("../middleware/errorHandler");

// ─── Helper: Send token response ─────────────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.generateAuthToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

// ─── @route   POST /api/auth/register ────────────────────────────────
// @desc    Register a new user
// @access  Public
const register = async (req, res, next) => {
  try {
    // Check for validation errors from express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { name, email, password } = req.body;

    // Check if email already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError("Email already registered.", 400));
    }

    // Create user (password hashing happens in model pre-save hook)
    const user = await User.create({ name, email, password });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error); // Pass to global error handler
  }
};

// ─── @route   POST /api/auth/login ───────────────────────────────────
// @desc    Login user and return JWT
// @access  Public
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { email, password } = req.body;

    // Find user WITH password (we excluded it by default in schema)
    const user = await User.findOne({ email }).select("+password");

    // Use generic message to avoid email enumeration attacks
    if (!user) {
      return next(new AppError("Invalid email or password.", 401));
    }

    // Compare entered password with hashed password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError("Invalid email or password.", 401));
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/auth/profile ──────────────────────────────────
// @desc    Get current logged-in user's profile
// @access  Private (requires JWT)
const getProfile = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @route   PUT /api/auth/profile ──────────────────────────────────
// @desc    Update current user's profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    // Only allow updating name and email (NOT password via this route)
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(
      (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,           // Return updated document
      runValidators: true, // Run schema validators on update
    });

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, updateProfile };
