// ============================================
//   utils/apiHelper.js
//   Axios wrapper for external API calls
// ============================================

const axios = require("axios");
const { AppError } = require("../middleware/errorHandler");

// ─── Create a configured Axios instance ──────────────────────────────
const weatherAxios = axios.create({
  baseURL: process.env.OPENWEATHER_BASE_URL,
  timeout: 8000, // 8 second timeout to avoid hanging requests
  params: {
    appid: process.env.OPENWEATHER_API_KEY,
    units: "metric", // Always return Celsius
  },
});

// ─── Axios Request Interceptor ────────────────────────────────────────
// Runs BEFORE every request - good for logging/auth injection
weatherAxios.interceptors.request.use(
  (config) => {
    console.log(`🌐 External API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error("❌ Request Interceptor Error:", error.message);
    return Promise.reject(error);
  }
);

// ─── Axios Response Interceptor ───────────────────────────────────────
// Runs AFTER every response - translates API errors to our AppError format
weatherAxios.interceptors.response.use(
  (response) => {
    console.log(`✅ External API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    // Handle Axios-specific errors with clear messages
    if (error.response) {
      // Server responded with a non-2xx status code
      const status = error.response.status;
      const apiMessage = error.response.data?.message || "External API error";

      if (status === 401) {
        throw new AppError("Invalid API key. Check your OPENWEATHER_API_KEY.", 500);
      }
      if (status === 404) {
        throw new AppError("City not found. Please check the city name.", 404);
      }
      if (status === 429) {
        throw new AppError("API rate limit reached. Please try again later.", 429);
      }
      throw new AppError(`External API error: ${apiMessage}`, status);
    } else if (error.request) {
      // Request was made but no response received (network issue / timeout)
      throw new AppError("External API is unreachable. Please try again.", 503);
    } else {
      // Something went wrong in setting up the request
      throw new AppError(`Request configuration error: ${error.message}`, 500);
    }
  }
);

// ─── API Functions ────────────────────────────────────────────────────

/**
 * Get current weather for a city
 * @param {string} city - City name
 * @returns {Object} Raw OpenWeatherMap response data
 */
const getWeatherByCity = async (city) => {
  const response = await weatherAxios.get("/weather", {
    params: { q: city },
  });
  return response.data;
};

/**
 * Get 5-day forecast for a city
 * @param {string} city - City name
 * @returns {Object} Raw forecast data from OpenWeatherMap
 */
const getForecastByCity = async (city) => {
  const response = await weatherAxios.get("/forecast", {
    params: { q: city },
  });
  return response.data;
};

module.exports = { getWeatherByCity, getForecastByCity };
