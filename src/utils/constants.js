export const TEMP_UNITS = {
  C: 'm',
  F: 'f',
};

export const TEMP_LABELS = {
  m: '°C',
  f: '°F',
};

export const FORECAST_DAY_OPTIONS = [5, 7, 10, 14];

export const WIND_SPEED_UNITS = {
  m: 'km/h',
  f: 'mph',
  s: 'm/s',
};

export const WEATHER_CODE_ICONS = {
  113: '☀️', // Sunny
  116: '⛅', // Partly cloudy
  119: '☁️', // Cloudy
  122: '☁️', // Overcast
  143: '🌫️', // Mist
  248: '🌫️', // Fog
  260: '🌫️', // Freezing fog
  263: '🌧️', // Patchy light drizzle
  266: '🌧️', // Light drizzle
  281: '🌧️', // Freezing drizzle
  284: '🌧️', // Heavy freezing drizzle
  296: '🌧️', // Light rain
  299: '🌧️', // Patchy moderate rain
  302: '🌧️', // Moderate rain
  305: '🌧️', // Patchy heavy rain
  308: '🌧️', // Heavy rain
  311: '🌧️', // Light freezing rain
  314: '🌧️', // Moderate/heavy freezing rain
  317: '🌨️', // Light sleet
  320: '🌨️', // Light sleet
  323: '🌨️', // Patchy light snow
  326: '🌨️', // Light snow
  329: '🌨️', // Patchy moderate snow
  332: '🌨️', // Moderate snow
  335: '🌨️', // Patchy heavy snow
  338: '🌨️', // Heavy snow
  350: '🌨️', // Ice pellets
  353: '🌧️', // Light rain shower
  356: '🌧️', // Heavy rain shower
  359: '🌧️', // Torrential rain shower
  362: '🌨️', // Light sleet showers
  365: '🌨️', // Heavy sleet showers
  368: '🌨️', // Light snow showers
  371: '🌨️', // Heavy snow showers
  374: '🌨️', // Light showers of ice pellets
  377: '🌨️', // Moderate/heavy ice pellets
  386: '⛈️', // Patchy thunderstorm
  389: '⛈️', // Thunderstorm
  392: '⛈️', // Patchy heavy thunderstorm
  395: '⛈️', // Heavy thunderstorm
};

export function getWeatherIcon(code) {
  return WEATHER_CODE_ICONS[code] || '🌡️';
}
