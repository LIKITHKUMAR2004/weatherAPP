import { useState, useCallback } from 'react';
import {
  getCurrentWeather,
  getForecastWeather,
  getHistoricalWeather,
  getMarineWeather,
  getLocationSuggestions,
} from '../services/weatherService';
import { TEMP_UNITS } from '../utils/constants';

export function useWeather() {
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [historical, setHistorical] = useState(null);
  const [marine, setMarine] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  const units = query ? (query.units || 'm') : 'm';
  const locationQuery = query ? (query.location || query) : '';

  const clearError = useCallback(() => setError(null), []);

  const fetchCurrent = useCallback(async (location, unitsParam = 'm') => {
    if (!location?.trim()) return null;
    setLoading(true);
    setError(null);
    try {
      const data = await getCurrentWeather(location.trim(), unitsParam);
      setCurrent(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch current weather');
      setCurrent(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchForecast = useCallback(async (location, days = 7, unitsParam = 'm') => {
    if (!location?.trim()) return null;
    setLoading(true);
    setError(null);
    try {
      const data = await getForecastWeather(location.trim(), days, unitsParam);
      setForecast(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch forecast');
      setForecast(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHistorical = useCallback(async (location, date, unitsParam = 'm') => {
    if (!location?.trim() || !date) return null;
    setLoading(true);
    setError(null);
    try {
      const data = await getHistoricalWeather(location.trim(), date, unitsParam);
      setHistorical(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch historical weather');
      setHistorical(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMarine = useCallback(async (lat, lon, unitsParam = 'm') => {
    if (lat == null || lon == null) return null;
    setLoading(true);
    setError(null);
    try {
      const data = await getMarineWeather(Number(lat), Number(lon), unitsParam);
      setMarine(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch marine weather');
      setMarine(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSuggestions = useCallback(async (searchText) => {
    if (!searchText || searchText.length < 2) {
      setSuggestions([]);
      return [];
    }
    try {
      const list = await getLocationSuggestions(searchText, 10);
      setSuggestions(Array.isArray(list) ? list : []);
      return list;
    } catch {
      setSuggestions([]);
      return [];
    }
  }, []);

  const search = useCallback(
    async (location, options = {}) => {
      const {
        units: u = 'm',
        forecastDays = 7,
        historicalDate = null,
        fetchCurrent: doCurrent = true,
        fetchForecast: doForecast = true,
        fetchHistorical: doHist = false,
        fetchMarine: doMarine = false,
        lat,
        lon,
      } = options;

      setQuery({ location, units: u });
      setError(null);

      const loc = typeof location === 'string' ? location.trim() : '';
      if (!loc && !(doMarine && lat != null && lon != null)) return;

      setLoading(true);
      try {
        const promises = [];
        if (doCurrent && loc) promises.push(getCurrentWeather(loc, u));
        if (doForecast && loc) promises.push(getForecastWeather(loc, forecastDays, u));
        if (doHist && loc && historicalDate) promises.push(getHistoricalWeather(loc, historicalDate, u));
        if (doMarine && lat != null && lon != null) promises.push(getMarineWeather(Number(lat), Number(lon), u));

        const results = await Promise.all(promises);
        let i = 0;
        if (doCurrent && loc) setCurrent(results[i++] || null);
        if (doForecast && loc) setForecast(results[i++] || null);
        if (doHist && loc && historicalDate) setHistorical(results[i++] || null);
        if (doMarine && lat != null && lon != null) setMarine(results[i++] || null);
      } catch (err) {
        setError(err.message || 'Request failed');
        setCurrent(null);
        setForecast(null);
        setHistorical(null);
        setMarine(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    current,
    forecast,
    historical,
    marine,
    suggestions,
    loading,
    error,
    query,
    units,
    locationQuery,
    clearError,
    fetchCurrent,
    fetchForecast,
    fetchHistorical,
    fetchMarine,
    fetchSuggestions,
    search,
    setSuggestions,
  };
}
