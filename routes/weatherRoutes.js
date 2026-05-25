// ============================================
//   routes/weatherRoutes.js - Weather Routes
// ============================================

const express = require("express");
const {
  getCurrentWeather,
  getWeatherForecast,
} = require("../controllers/weatherController");

const { protect } = require("../middleware/auth");

const router = express.Router();

// All weather routes require authentication
// protect middleware runs before every route below
router.use(protect);

// GET /api/weather/current?city=London
router.get("/current", getCurrentWeather);

// GET /api/weather/forecast?city=London
router.get("/forecast", getWeatherForecast);

module.exports = router;

/*
  API ENDPOINTS SUMMARY:
  ─────────────────────────────────────────────────────────
  GET  /api/weather/current?city=London   → Current weather (Private)
  GET  /api/weather/forecast?city=London  → 5-day forecast  (Private)
*/
