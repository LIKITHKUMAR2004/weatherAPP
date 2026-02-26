import { forwardRef } from 'react';
import '../styles/global.css';

const Card = forwardRef(function Card(
  { className = '', children, glass = true, hover = true, padding = true, ...props },
  ref
) {
  const base = glass ? 'glass' : '';
  const paddingClass = padding ? 'card-padding' : '';
  const hoverClass = hover ? 'card-hoverable' : '';

  return (
    <div
      ref={ref}
      className={`${base} ${paddingClass} ${hoverClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
});

export default Card;
