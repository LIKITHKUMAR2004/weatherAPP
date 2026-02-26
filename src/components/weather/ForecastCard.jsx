import Card from '../Card';
import WeatherIcon from '../WeatherIcon';
import { TEMP_LABELS } from '../../utils/constants';
import '../../styles/global.css';

export default function ForecastCard({ data, units = 'm', days = 7 }) {
  if (!data?.forecast) return null;

  const forecast = data.forecast;
  const keys = Object.keys(forecast).filter((k) => k !== 'location').slice(0, days);
  const suffix = TEMP_LABELS[units] || '°C';

  return (
    <Card className="forecast-card animate-slide-up">
      <h2 className="forecast-title">Forecast</h2>
      <div className="forecast-list">
        {keys.map((dateKey) => {
          const day = forecast[dateKey];
          if (!day) return null;
          const date = new Date(dateKey);
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
          const high = day.maxtemp ?? day.tempMax ?? day.max;
          const low = day.mintemp ?? day.tempMin ?? day.min;
          const code = day.weather_code ?? day.code ?? 113;
          return (
            <div key={dateKey} className="forecast-day">
              <span className="forecast-day-name">{dayName}</span>
              <WeatherIcon code={code} size={28} />
              <span className="forecast-day-temp">
                {high != null ? `${high}${suffix}` : '—'} / {low != null ? `${low}${suffix}` : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
