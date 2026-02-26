import Button from './Button';
import '../styles/global.css';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-message glass card-padding">
      <span className="error-message-icon" aria-hidden>⚠️</span>
      <p className="error-message-text">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
