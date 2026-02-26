import '../styles/global.css';

export default function Skeleton({ width, height, className = '', style = {} }) {
  return (
    <div
      className={`skeleton ${className}`.trim()}
      style={{ width: width ?? '100%', height: height ?? 20, ...style }}
      aria-hidden
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="glass card-padding stagger-item">
      <Skeleton height={24} width="60%" style={{ marginBottom: 12 }} />
      <Skeleton height={48} style={{ marginBottom: 8 }} />
      <Skeleton height={16} width="80%" style={{ marginBottom: 16 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Skeleton height={36} width={80} />
        <Skeleton height={36} width={80} />
      </div>
    </div>
  );
}
