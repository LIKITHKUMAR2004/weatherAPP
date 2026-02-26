import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'weather-saas-search-history';
const MAX_ITEMS = 15;

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_ITEMS)));
  } catch {
    // ignore
  }
}

export function useSearchHistory() {
  const [history, setHistory] = useState(loadHistory);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const addToHistory = useCallback((query) => {
    const q = typeof query === 'string' ? query.trim() : String(query).trim();
    if (!q) return;
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.toLowerCase() !== q.toLowerCase());
      return [q, ...filtered].slice(0, MAX_ITEMS);
    });
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  return { history, addToHistory, clearHistory };
}
