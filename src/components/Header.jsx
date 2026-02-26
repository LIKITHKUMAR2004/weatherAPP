import Button from './Button';
import '../styles/global.css';

export default function Header({ theme, onToggleTheme, onFavoriteClick, isFavorite, onToggleFavorite, locationName }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-brand">
          <span className="header-logo" aria-hidden>🌤️</span>
          <h1 className="header-title">WeatherStack</h1>
        </div>
        <div className="header-actions">
          {locationName && onToggleFavorite && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {isFavorite ? '❤️' : '🤍'} {isFavorite ? 'Saved' : 'Save'}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'} {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>
        </div>
      </div>
    </header>
  );
}
