import { useState, useRef, useEffect } from 'react';
import '../styles/global.css';

export default function SearchBar({
  value,
  onChange,
  onSearch,
  suggestions = [],
  onSuggestionSelect,
  placeholder = 'Search city or location...',
  disabled,
  history = [],
  onHistorySelect,
  favorites = [],
  onFavoriteSelect,
}) {
  const [focused, setFocused] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const wrapperRef = useRef(null);

  const showSuggestions = focused && (suggestions.length > 0 || (value.length < 2 && (history.length > 0 || favorites.length > 0)));
  const list = value.length >= 2 ? suggestions : [...favorites, ...history].slice(0, 8);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setFocused(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h < list.length - 1 ? h + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h > 0 ? h - 1 : list.length - 1));
    } else if (e.key === 'Enter' && highlight >= 0 && list[highlight]) {
      e.preventDefault();
      const item = list[highlight];
      const str = typeof item === 'string' ? item : item?.name || item?.label || '';
      onSuggestionSelect ? onSuggestionSelect(str) : onHistorySelect ? onHistorySelect(str) : onFavoriteSelect ? onFavoriteSelect(str) : onChange(str);
      setFocused(false);
      setHighlight(-1);
    } else if (e.key === 'Escape') {
      setFocused(false);
      setHighlight(-1);
    }
  };

  return (
    <div className="search-bar-wrapper" ref={wrapperRef}>
      <div className={`search-bar glass ${focused ? 'search-bar-focused' : ''}`}>
        <span className="search-bar-icon" aria-hidden>🔍</span>
        <input
          type="text"
          className="search-bar-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Search location"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
        />
        <button
          type="button"
          className="btn btn-primary btn-sm search-bar-submit"
          onClick={() => onSearch(value)}
          disabled={disabled || !value.trim()}
        >
          Search
        </button>
      </div>
      {showSuggestions && (
        <ul className="search-suggestions glass" role="listbox">
          {list.map((item, i) => {
            const label = typeof item === 'string' ? item : item?.name || item?.label || '';
            return (
              <li
                key={i}
                role="option"
                aria-selected={highlight === i}
                className={`search-suggestion-item ${highlight === i ? 'highlight' : ''}`}
                onMouseEnter={() => setHighlight(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSuggestionSelect ? onSuggestionSelect(label) : onHistorySelect ? onHistorySelect(label) : onFavoriteSelect ? onFavoriteSelect(label) : onChange(label);
                  setFocused(false);
                }}
              >
                {label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
