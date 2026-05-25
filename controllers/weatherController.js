// ============================================
//   controllers/weatherController.js
//   Third-Party API Integration: OpenWeatherMap
// ============================================

const { getWeatherByCity, getForecastByCity } = require("../utils/apiHelper");
const { AppError } = require("../middleware/errorHandler");

// ─── @route   GET /api/weather/current?city=London ───────────────────
// @desc    Get current weather for a city
// @access  Private
const getCurrentWeather = async (req, res, next) => {
  try {
    const { city } = req.query;

    if (!city || city.trim() === "") {
      return next(new AppError("Please provide a city name.", 400));
    }

    const weatherData = await getWeatherByCity(city.trim());

    // Transform API response into our clean format
    const weather = {
      city: weatherData.name,
      country: weatherData.sys.country,
      temperature: {
        current: Math.round(weatherData.main.temp),
        feelsLike: Math.round(weatherData.main.feels_like),
        min: Math.round(weatherData.main.temp_min),
        max: Math.round(weatherData.main.temp_max),
        unit: "°C",
      },
      humidity: weatherData.main.humidity,
      windSpeed: weatherData.wind.speed,
      description: weatherData.weather[0].description,
      icon: `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`,
      fetchedAt: new Date().toISOString(),
    };

    res.status(200).json({
      success: true,
      data: weather,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/weather/forecast?city=London ──────────────────
// @desc    Get 5-day weather forecast for a city
// @access  Private
const getWeatherForecast = async (req, res, next) => {
  try {
    const { city } = req.query;

    if (!city || city.trim() === "") {
      return next(new AppError("Please provide a city name.", 400));
    }

    const forecastData = await getForecastByCity(city.trim());

    // Group forecast by day (API returns entries every 3 hours)
    const dailyForecasts = {};
    forecastData.list.forEach((entry) => {
      const date = entry.dt_txt.split(" ")[0]; // "2024-01-15"
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          date,
          temps: [],
          descriptions: [],
        };
      }
      dailyForecasts[date].temps.push(Math.round(entry.main.temp));
      dailyForecasts[date].descriptions.push(entry.weather[0].description);
    });

    // Build clean daily summary
    const forecast = Object.values(dailyForecasts)
      .slice(0, 5) // Limit to 5 days
      .map((day) => ({
        date: day.date,
        avgTemp: Math.round(
          day.temps.reduce((a, b) => a + b, 0) / day.temps.length
        ),
        minTemp: Math.min(...day.temps),
        maxTemp: Math.max(...day.temps),
        description: day.descriptions[Math.floor(day.descriptions.length / 2)],
      }));

    res.status(200).json({
      success: true,
      city: forecastData.city.name,
      country: forecastData.city.country,
      data: forecast,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCurrentWeather, getWeatherForecast };
