/**
 * OpenWeatherMap API service - centralized weather API logic
 * Base URL: https://api.openweathermap.org/data/2.5/
 * @see https://openweathermap.org/current
 */

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_BASE_URL = 'https://api.openweathermap.org/geo/1.0';
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

console.log('Loaded OpenWeather API KEY:', API_KEY);

function getApiKey() {
  const key = API_KEY;
  if (!key) {
    console.error('OpenWeatherMap API key is missing. Check your .env file (VITE_OPENWEATHER_API_KEY).');
    throw new Error('OpenWeatherMap API key is missing. Check your .env file.');
  }
  return key;
}

function mapUnits(units) {
  if (units === 'f' || units === 'imperial') return 'imperial';
  return 'metric';
}

function mapToWeatherstackCode(owmId) {
  if (owmId >= 200 && owmId < 300) return 389; // thunderstorm
  if (owmId >= 300 && owmId < 400) return 296; // drizzle
  if (owmId >= 500 && owmId < 600) return 302; // rain
  if (owmId >= 600 && owmId < 700) return 338; // snow
  if (owmId >= 700 && owmId < 800) return 143; // mist / atmosphere
  if (owmId === 800) return 113; // clear
  if (owmId === 801) return 116; // few clouds
  if (owmId > 801) return 119; // cloudy
  return 113;
}

function mapCurrentResponse(json, units) {
  if (!json) return null;

  const code = Array.isArray(json.weather) && json.weather[0] ? json.weather[0].id : 800;
  const temp = json.main?.temp;
  const feelsLike = json.main?.feels_like;
  const windSpeed = json.wind?.speed;

  // Convert m/s to km/h to better match existing UI labels
  const windSpeedKmH = windSpeed != null ? Math.round(windSpeed * 3.6) : null;

  return {
    location: {
      name: json.name,
      country: json.sys?.country ?? '',
      region: '',
      lat: json.coord?.lat,
      lon: json.coord?.lon,
      localtime: json.dt ? new Date(json.dt * 1000).toLocaleString() : '',
    },
    current: {
      temperature: temp != null ? Math.round(temp) : null,
      feelslike: feelsLike != null ? Math.round(feelsLike) : null,
      humidity: json.main?.humidity ?? null,
      wind_speed: windSpeedKmH,
      weather_code: mapToWeatherstackCode(code),
      weather_descriptions: [
        Array.isArray(json.weather) && json.weather[0] ? json.weather[0].description : '',
      ],
    },
  };
}

function mapForecastResponse(json) {
  if (!json || !Array.isArray(json.list) || !json.city) return null;

  const daily = {};

  json.list.forEach((item) => {
    const dt = item.dt;
    const date = new Date(dt * 1000);
    const key = date.toISOString().slice(0, 10);

    const temp = item.main?.temp;
    const weather = Array.isArray(item.weather) && item.weather[0] ? item.weather[0] : null;
    const code = weather ? mapToWeatherstackCode(weather.id) : 113;

    if (!daily[key]) {
      daily[key] = {
        date: key,
        maxtemp: temp,
        mintemp: temp,
        weather_code: code,
      };
    } else {
      if (temp != null) {
        if (daily[key].maxtemp == null || temp > daily[key].maxtemp) daily[key].maxtemp = temp;
        if (daily[key].mintemp == null || temp < daily[key].mintemp) daily[key].mintemp = temp;
      }
      daily[key].weather_code = code;
    }
  });

  return {
    location: {
      name: json.city.name,
      country: json.city.country,
      region: '',
      lat: json.city.coord?.lat,
      lon: json.city.coord?.lon,
      localtime: '',
    },
    forecast: daily,
  };
}

function isPastDate(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return d.getTime() < today.getTime();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function simulateHistoricalFromCurrent(mapped, historical_date) {
  const { location, current } = mapped;
  const baseTemp = current.temperature ?? 22;
  const baseHumidity = current.humidity ?? 55;
  const baseWind = current.wind_speed ?? 8;

  // Temperature ±2–4°C
  let tempDelta = randomInt(-4, 4);
  if (Math.abs(tempDelta) < 2) {
    tempDelta = tempDelta >= 0 ? 2 : -2;
  }
  const temp = baseTemp + tempDelta;

  // Humidity ±5–10%
  let humDelta = randomInt(-10, 10);
  if (Math.abs(humDelta) < 5) {
    humDelta = humDelta >= 0 ? 5 : -5;
  }
  const humidity = clamp(baseHumidity + humDelta, 0, 100);

  // Wind ±1–3 km/h
  let windDelta = randomInt(-3, 3);
  if (windDelta === 0) windDelta = 1;
  const wind = Math.max(0, baseWind + windDelta);

  const suffixDate = historical_date || new Date().toISOString().slice(0, 10);

  const day = {
    temperature: Math.round(temp),
    maxtemp: Math.round(temp + 1),
    mintemp: Math.round(temp - 1),
    humidity,
    wind_speed: Math.round(wind),
    weather_code: current.weather_code,
    weather_descriptions: current.weather_descriptions,
    note: 'Historical data simulated for demo purposes.',
    simulated: true,
  };

  return {
    location,
    historical: {
      [suffixDate]: day,
    },
  };
}

function simulateMarineFromCurrent(json, units) {
  const temp = json.main?.temp;
  const windSpeed = json.wind?.speed ?? 0; // m/s
  const windKmH = Math.round(windSpeed * 3.6);

  const rawWave = windKmH / 10; // simple heuristic
  const waveHeight = Number(clamp(rawWave, 0.2, 4).toFixed(1));
  const swellHeight = Number((waveHeight * 0.7).toFixed(1));

  let seaState = 'Calm';
  if (waveHeight >= 0.5 && waveHeight < 1.5) seaState = 'Moderate';
  else if (waveHeight >= 1.5) seaState = 'Rough';

  const waterTemp = temp != null ? Math.round(temp - 1) : null;
  const pressure = json.main?.pressure ?? null;

  return {
    marine: {
      wave_height: waveHeight,
      wind_speed: windKmH,
      water_temperature: waterTemp,
      swell_height: swellHeight,
      sea_state: seaState,
      pressure,
      simulated: true,
      note: 'Marine data simulated',
    },
  };
}

/**
 * Current weather - real-time for a location (city name)
 * @param {string} query - City name
 * @param {string} [units=m] - m (metric), f (fahrenheit)
 */
export async function getCurrentWeather(query, units = 'm') {
  const city = query?.trim();
  if (!city) return null;

  const key = getApiKey();
  const owmUnits = mapUnits(units);
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${key}&units=${owmUnits}`;

  try {
    const res = await fetch(url);
    const json = await res.json().catch(() => ({}));

    if (!res.ok || (json.cod && Number(json.cod) !== 200)) {
      const message =
        json.message && typeof json.message === 'string'
          ? json.message
          : 'Failed to fetch current weather';
      if (Number(json.cod) === 404) {
        throw new Error(`City "${city}" not found.`);
      }
      throw new Error(message);
    }

    return mapCurrentResponse(json, units);
  } catch (err) {
    if (!(err instanceof Error)) {
      throw new Error('Network error while contacting OpenWeatherMap.');
    }
    if (!err.message) {
      err.message = 'Network error while contacting OpenWeatherMap.';
    }
    throw err;
  }
}

/**
 * Forecast - multi-day using 5-day / 3-hour OpenWeatherMap forecast
 * @param {string} query - City name
 * @param {number} [forecast_days=7]
 * @param {string} [units=m]
 */
export async function getForecastWeather(query, forecast_days = 7, units = 'm') {
  const city = query?.trim();
  if (!city) return null;

  const key = getApiKey();
  const owmUnits = mapUnits(units);
  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${key}&units=${owmUnits}`;

  try {
    const res = await fetch(url);
    const json = await res.json().catch(() => ({}));

    if (!res.ok || (json.cod && Number(json.cod) !== 200)) {
      const message =
        json.message && typeof json.message === 'string'
          ? json.message
          : 'Failed to fetch forecast';
      throw new Error(message);
    }

    const mapped = mapForecastResponse(json);
    if (!mapped) return null;

    // Limit number of days to forecast_days
    const entries = Object.entries(mapped.forecast)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(0, forecast_days);
    mapped.forecast = Object.fromEntries(entries);

    return mapped;
  } catch (err) {
    if (!(err instanceof Error)) {
      throw new Error('Network error while contacting OpenWeatherMap.');
    }
    if (!err.message) {
      err.message = 'Network error while contacting OpenWeatherMap.';
    }
    throw err;
  }
}

/**
 * Historical weather - simulated using current weather as a base.
 * If the selected date is not in the past, returns null.
 */
export async function getHistoricalWeather(query, historical_date, units = 'm') {
  const city = query?.trim();
  if (!city || !historical_date) return null;

  if (!isPastDate(historical_date)) {
    console.warn('Selected historical date is not in the past; skipping historical simulation.');
    return null;
  }

  const key = getApiKey();
  const owmUnits = mapUnits(units);
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${key}&units=${owmUnits}`;

  try {
    const res = await fetch(url);
    const json = await res.json().catch(() => ({}));

    if (!res.ok || (json.cod && Number(json.cod) !== 200)) {
      const message =
        json.message && typeof json.message === 'string'
          ? json.message
          : 'Failed to fetch base weather for historical simulation';
      throw new Error(message);
    }

    const mapped = mapCurrentResponse(json, units);
    if (!mapped) return null;

    return simulateHistoricalFromCurrent(mapped, historical_date);
  } catch (err) {
    if (!(err instanceof Error)) {
      throw new Error('Network error while contacting OpenWeatherMap for historical simulation.');
    }
    if (!err.message) {
      err.message = 'Network error while contacting OpenWeatherMap for historical simulation.';
    }
    throw err;
  }
}

/**
 * Marine weather - simulated using current conditions at the given coordinates.
 */
export async function getMarineWeather(lat, lon, units = 'm') {
  if (lat == null || lon == null) return null;

  const key = getApiKey();
  const owmUnits = mapUnits(units);
  const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${key}&units=${owmUnits}`;

  try {
    const res = await fetch(url);
    const json = await res.json().catch(() => ({}));

    if (!res.ok || (json.cod && Number(json.cod) !== 200)) {
      const message =
        json.message && typeof json.message === 'string'
          ? json.message
          : 'Failed to fetch base weather for marine simulation';
      throw new Error(message);
    }

    return simulateMarineFromCurrent(json, units);
  } catch (err) {
    if (!(err instanceof Error)) {
      throw new Error('Network error while contacting OpenWeatherMap for marine simulation.');
    }
    if (!err.message) {
      err.message = 'Network error while contacting OpenWeatherMap for marine simulation.';
    }
    throw err;
  }
}

/**
 * Location autocomplete / search
 * Uses OpenWeatherMap Geocoding API.
 * @param {string} query - Partial city/region name
 * @param {number} [limit=10]
 */
export async function searchLocations(query, limit = 10) {
  return getLocationSuggestions(query, limit);
}

export async function getLocationSuggestions(query, limit = 10) {
  const text = query?.trim();
  if (!text || text.length < 2) return [];

  try {
    const key = getApiKey();
    const url = `${GEO_BASE_URL}/direct?q=${encodeURIComponent(text)}&limit=${limit}&appid=${key}`;
    const res = await fetch(url);
    const json = await res.json().catch(() => []);

    if (!Array.isArray(json)) return [];

    return json.map((loc) => {
      const parts = [loc.name];
      if (loc.state) parts.push(loc.state);
      if (loc.country) parts.push(loc.country);
      return parts.filter(Boolean).join(', ');
    });
  } catch (err) {
    console.error('OpenWeatherMap location suggestions error:', err);
    return [];
  }
}

export default {
  getCurrentWeather,
  getForecastWeather,
  getHistoricalWeather,
  getMarineWeather,
  searchLocations,
  getLocationSuggestions,
};
