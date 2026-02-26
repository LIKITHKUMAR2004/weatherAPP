import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'weather-saas-favorites';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(loadFavorites);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const addFavorite = useCallback((city) => {
    const name = typeof city === 'string' ? city : (city?.name || city?.label || String(city));
    if (!name.trim()) return;
    setFavorites((prev) => {
      const exists = prev.some((f) => f.toLowerCase() === name.trim().toLowerCase());
      if (exists) return prev;
      return [...prev, name.trim()].slice(-20);
    });
  }, []);

  const removeFavorite = useCallback((city) => {
    const name = typeof city === 'string' ? city : (city?.name || city?.label || String(city));
    setFavorites((prev) => prev.filter((f) => f.toLowerCase() !== name.trim().toLowerCase()));
  }, []);

  const isFavorite = useCallback(
    (city) => {
      const name = typeof city === 'string' ? city : (city?.name || city?.label || String(city));
      return favorites.some((f) => f.toLowerCase() === name?.trim().toLowerCase());
    },
    [favorites]
  );

  const toggleFavorite = useCallback(
    (city) => {
      if (isFavorite(city)) removeFavorite(city);
      else addFavorite(city);
    },
    [isFavorite, addFavorite, removeFavorite]
  );

  return { favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite };
}
