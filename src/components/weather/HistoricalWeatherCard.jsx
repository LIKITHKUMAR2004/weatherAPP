import Card from '../Card';
import WeatherIcon from '../WeatherIcon';
import { TEMP_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/dateHelpers';
import '../../styles/global.css';

export default function HistoricalWeatherCard({ data, units = 'm', selectedDate }) {
  if (!data?.historical) return null;

  const hist = data.historical;
  const keys = Object.keys(hist).filter((k) => !['location'].includes(k));
  const dateKey = (selectedDate && hist[selectedDate] ? selectedDate : keys[0]) || keys[0];
  const day = dateKey ? hist[dateKey] : null;
  if (!day) return null;

  const suffix = TEMP_LABELS[units] || '°C';
  const temp = day.temperature ?? day.avgtemp ?? day.avg;
  const desc = day.weather_descriptions?.[0] ?? day.weather_desc ?? '—';
  const code = day.weather_code ?? day.code ?? 113;

  return (
    <Card className="historical-card animate-slide-up">
      <h2 className="historical-title">Historical</h2>
      <p className="historical-date">{formatDate(dateKey)}</p>
      <div className="historical-main">
        <WeatherIcon code={code} size={48} />
        <div>
          <span className="historical-temp">{temp != null ? `${temp}${suffix}` : '—'}</span>
          <p className="historical-desc">{desc}</p>
        </div>
      </div>
      <div className="historical-grid">
        {day.maxtemp != null && (
          <div className="historical-metric">
            <span className="metric-label">High</span>
            <span className="metric-value">{day.maxtemp}{suffix}</span>
          </div>
        )}
        {day.mintemp != null && (
          <div className="historical-metric">
            <span className="metric-label">Low</span>
            <span className="metric-value">{day.mintemp}{suffix}</span>
          </div>
        )}
        {day.precip != null && (
          <div className="historical-metric">
            <span className="metric-label">Precip</span>
            <span className="metric-value">{day.precip} mm</span>
          </div>
        )}
      </div>
      {day.note && (
        <p
          style={{
            marginTop: '0.75rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          {day.note}
        </p>
      )}
    </Card>
  );
}
