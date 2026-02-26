import { getWeatherIcon } from '../utils/constants';
import '../styles/global.css';

export default function WeatherIcon({ code, size = 48, className = '' }) {
  const icon = getWeatherIcon(code);
  return (
    <span
      className={`weather-icon ${className}`.trim()}
      style={{ fontSize: size }}
      role="img"
      aria-label="Weather condition"
    >
      {icon}
    </span>
  );
}
