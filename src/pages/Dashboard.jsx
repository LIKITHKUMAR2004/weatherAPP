import { useState, useCallback, useEffect } from 'react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import { SkeletonCard } from '../components/Skeleton';
import CurrentWeatherCard from '../components/weather/CurrentWeatherCard';
import ForecastCard from '../components/weather/ForecastCard';
import HistoricalWeatherCard from '../components/weather/HistoricalWeatherCard';
import MarineWeatherCard from '../components/weather/MarineWeatherCard';
import { useWeather } from '../hooks/useWeather';
import { useTheme } from '../hooks/useTheme';
import { useFavorites } from '../hooks/useFavorites';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { FORECAST_DAY_OPTIONS } from '../utils/constants';
import { getDefaultHistoricalDate } from '../utils/dateHelpers';
import '../styles/global.css';

export default function Dashboard() {
  const { theme, toggleTheme } = useTheme();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const { history, addToHistory, clearHistory } = useSearchHistory();
  const {
    current,
    forecast,
    historical,
    marine,
    loading,
    error,
    query,
    units,
    locationQuery,
    clearError,
    search,
    fetchCurrent,
    fetchForecast,
    fetchHistorical,
    fetchMarine,
    fetchSuggestions,
    suggestions,
    setSuggestions,
  } = useWeather();

  const [searchInput, setSearchInput] = useState('');
  const [tempUnit, setTempUnit] = useState('m');
  const [forecastDays, setForecastDays] = useState(7);
  const [historicalDate, setHistoricalDate] = useState(getDefaultHistoricalDate());

  const locationName = current?.location?.name || locationQuery;
  const lat = current?.location?.lat;
  const lon = current?.location?.lon;

  const runSearch = useCallback(
    async (location, skipHistory) => {
      const loc = (location || searchInput || '').trim();
      if (!loc) return;
      if (!skipHistory) addToHistory(loc);
      setSearchInput(loc);
      await search(loc, {
        units: tempUnit,
        forecastDays,
        historicalDate,
        fetchCurrent: true,
        fetchForecast: true,
        fetchHistorical: true,
        fetchMarine: false,
      });
    },
    [searchInput, tempUnit, forecastDays, historicalDate, addToHistory, search]
  );

  useEffect(() => {
    if (!locationQuery || !current?.location) return;
    const { lat: la, lon: lo } = current.location;
    if (la != null && lo != null) {
      fetchMarine(la, lo, tempUnit).catch(() => {});
    }
  }, [current?.location?.lat, current?.location?.lon, tempUnit, locationQuery, fetchMarine]);

  const handleSearch = useCallback(() => {
    runSearch(searchInput);
  }, [runSearch, searchInput]);

  const handleSuggestionOrHistory = useCallback(
    (location) => {
      setSearchInput(location);
      runSearch(location, false);
      setSuggestions([]);
    },
    [runSearch, setSuggestions]
  );

  useEffect(() => {
    if (!searchInput || searchInput.length < 2) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => fetchSuggestions(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput, fetchSuggestions, setSuggestions]);

  useEffect(() => {
    if (current && lat != null && lon != null) {
      fetchMarine(lat, lon, tempUnit).catch(() => {});
    }
  }, [current?.location?.lat, current?.location?.lon, tempUnit]);

  const hasData = current || forecast || historical || marine;
  const marineData = marine?.marine ?? marine;
  const showMarine = marine && (marineData && (typeof marineData === 'object' && Object.keys(marineData).length > 0) || (Array.isArray(marineData) && marineData.length > 0));

  return (
    <div className="dashboard-page">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleFavorite={() => locationName && toggleFavorite(locationName)}
        isFavorite={locationName ? isFavorite(locationName) : false}
        locationName={locationName}
      />

      <main className="dashboard-main">
        <section className="dashboard-hero">
          <h2 className="dashboard-hero-title">Global weather intelligence</h2>
          <p className="dashboard-hero-subtitle">
            Search any city for current, forecast, historical, and marine data.
          </p>
          <div className="dashboard-search-wrap">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSearch={handleSearch}
              suggestions={suggestions}
              onSuggestionSelect={handleSuggestionOrHistory}
              history={history}
              onHistorySelect={handleSuggestionOrHistory}
              favorites={favorites}
              onFavoriteSelect={handleSuggestionOrHistory}
              disabled={loading}
              placeholder="City, region, or ZIP..."
            />
          </div>

          <div className="dashboard-controls">
            <div className="unit-toggle">
              <button
                type="button"
                className={tempUnit === 'm' ? 'active' : ''}
                onClick={() => setTempUnit('m')}
                aria-pressed={tempUnit === 'm'}
              >
                °C
              </button>
              <button
                type="button"
                className={tempUnit === 'f' ? 'active' : ''}
                onClick={() => setTempUnit('f')}
                aria-pressed={tempUnit === 'f'}
              >
                °F
              </button>
            </div>
            <label>
              Forecast days:
              <select
                value={forecastDays}
                onChange={(e) => setForecastDays(Number(e.target.value))}
              >
                {FORECAST_DAY_OPTIONS.map((d) => (
                  <option key={d} value={d}>{d} days</option>
                ))}
              </select>
            </label>
            <label>
              Historical date:
              <input
                type="date"
                value={historicalDate}
                onChange={(e) => setHistoricalDate(e.target.value)}
                className="dashboard-date-input"
              />
            </label>
            {history.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearHistory}>
                Clear history
              </Button>
            )}
          </div>
        </section>

        {error && (
          <div className="dashboard-section animate-fade-in">
            <ErrorMessage message={error} onRetry={() => { clearError(); handleSearch(); }} />
          </div>
        )}

        {loading && !hasData && (
          <div className="dashboard-grid stagger">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {!loading && !hasData && !error && (
          <div className="dashboard-section">
            <Card>
              <EmptyState
                icon="🔍"
                title="Search for a location"
                description="Enter a city name, region, or ZIP code to see current weather, forecast, historical data, and marine conditions."
                action={
                  <Button onClick={() => document.querySelector('.search-bar-input')?.focus()}>
                    Start searching
                  </Button>
                }
              />
            </Card>
          </div>
        )}

        {hasData && (
          <div className="dashboard-section dashboard-grid dashboard-grid--sidebar stagger">
            {current && (
              <CurrentWeatherCard data={current} units={tempUnit} />
            )}
            {forecast && (
              <ForecastCard
                data={forecast}
                units={tempUnit}
                days={forecastDays}
              />
            )}
            {historical && (
              <HistoricalWeatherCard
                data={historical}
                units={tempUnit}
                selectedDate={historicalDate}
              />
            )}
            {showMarine && (
              <MarineWeatherCard data={{ marine: marineData }} units={tempUnit} />
            )}
          </div>
        )}

        {loading && hasData && (
          <div className="dashboard-loading-overlay">
            <span className="loading-spinner" aria-hidden />
            <span>Updating...</span>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by Weatherstack API · Production-ready Weather SaaS</p>
      </footer>
    </div>
  );
}
