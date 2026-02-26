import Card from '../Card';
import WeatherIcon from '../WeatherIcon';
import { TEMP_LABELS } from '../../utils/constants';
import '../../styles/global.css';

function getFireRisk(tempC, humidity, windKmH) {
  if (tempC == null || humidity == null || windKmH == null) {
    return { label: 'N/A', color: 'var(--text-muted)' };
  }

  let score = 0;
  if (tempC > 35) score += 1;
  if (humidity < 30) score += 1;
  if (windKmH > 10) score += 1;

  if (score >= 3) {
    return { label: 'High', color: 'var(--error)' };
  }
  if (score === 2) {
    return { label: 'Medium', color: 'var(--warning)' };
  }
  return { label: 'Low', color: 'var(--success)' };
}

export default function CurrentWeatherCard({ data, units = 'm' }) {
  if (!data?.location || !data?.current) return null;

  const { location, current } = data;
  const suffix = TEMP_LABELS[units] || '°C';
  const fireRisk = getFireRisk(current.temperature, current.humidity, current.wind_speed);

  return (
    <Card className="current-weather-card animate-slide-up">
      <div className="current-weather-header">
        <div>
          <h2 className="current-weather-location">{location.name}, {location.country}</h2>
          {location.region && <p className="current-weather-region">{location.region}</p>}
        </div>
        <WeatherIcon code={current.weather_code} size={56} />
      </div>
      <div className="current-weather-temp">
        <span className="current-weather-temp-value">{current.temperature}</span>
        <span className="current-weather-temp-unit">{suffix}</span>
      </div>
      <p className="current-weather-desc">
        {Array.isArray(current.weather_descriptions) ? current.weather_descriptions[0] : current.weather_descriptions}
      </p>
      <div className="current-weather-grid">
        <div className="current-weather-metric">
          <span className="metric-label">Feels like</span>
          <span className="metric-value">{current.feelslike}{suffix}</span>
        </div>
        <div className="current-weather-metric">
          <span className="metric-label">Humidity</span>
          <span className="metric-value">{current.humidity}%</span>
        </div>
        <div className="current-weather-metric">
          <span className="metric-label">Wind</span>
          <span className="metric-value">{current.wind_speed} km/h</span>
        </div>
        {location.localtime && (
          <div className="current-weather-metric">
            <span className="metric-label">Local time</span>
            <span className="metric-value">{location.localtime}</span>
          </div>
        )}
        <div className="current-weather-metric">
          <span className="metric-label">Fire risk</span>
          <span className="metric-value" style={{ color: fireRisk.color }}>
            {fireRisk.label}
          </span>
        </div>
      </div>
      {(location.lat != null && location.lon != null) && (
        <p className="current-weather-coords">
          {location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°
        </p>
      )}
    </Card>
  );
}
