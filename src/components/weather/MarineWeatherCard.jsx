import Card from '../Card';
import '../../styles/global.css';

export default function MarineWeatherCard({ data, units = 'm' }) {
  if (!data?.marine) return null;

  const marine = data.marine;
  const first = Array.isArray(marine) ? marine[0] : marine;
  if (!first) return null;

  const waveHeight = first.wave_height ?? first.waveHeight;
  const windSpeed = first.wind_speed ?? first.windSpeed;
  const waterTemp = first.water_temperature ?? first.waterTemperature;
  const swell = first.swell_height ?? first.swellHeight;

  return (
    <Card className="marine-card animate-slide-up">
      <h2 className="marine-title">Marine</h2>
      <div className="marine-grid">
        {waveHeight != null && (
          <div className="marine-metric">
            <span className="metric-label">Wave height</span>
            <span className="metric-value">{waveHeight} m</span>
          </div>
        )}
        {windSpeed != null && (
          <div className="marine-metric">
            <span className="metric-label">Wind speed</span>
            <span className="metric-value">{windSpeed} km/h</span>
          </div>
        )}
        {waterTemp != null && (
          <div className="marine-metric">
            <span className="metric-label">Water temp</span>
            <span className="metric-value">{waterTemp}°C</span>
          </div>
        )}
        {swell != null && (
          <div className="marine-metric">
            <span className="metric-label">Swell</span>
            <span className="metric-value">{swell} m</span>
          </div>
        )}
      </div>
      {Object.keys(first).length === 0 && (
        <p className="marine-empty">Marine data not available for this location.</p>
      )}
      {first.note && (
        <p
          style={{
            marginTop: '0.75rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          {first.note}
        </p>
      )}
    </Card>
  );
}
