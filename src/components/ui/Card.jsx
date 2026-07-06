export function Card({ children, className = '', glow = false, onClick, ...props }) {
  return (
    <div
      className={`glass rounded-2xl p-4 transition-all duration-200 ${
        glow ? 'glow-accent' : ''
      } ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`flex items-center justify-between mb-3 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`text-sm font-medium text-text-secondary uppercase tracking-wider ${className}`}>{children}</h3>;
}

export function CardValue({ children, className = '' }) {
  return <p className={`text-2xl font-bold text-text-primary ${className}`}>{children}</p>;
}

export function CardDetail({ children, className = '' }) {
  return <p className={`text-xs text-text-muted mt-1 ${className}`}>{children}</p>;
}
