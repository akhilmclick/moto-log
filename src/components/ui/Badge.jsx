const badgeVariants = {
  default: 'bg-surface-light text-text-secondary',
  accent: 'bg-accent/15 text-accent',
  cyan: 'bg-cyan/15 text-cyan',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/15 text-danger',
  routine: 'bg-cyan/15 text-cyan',
  repair: 'bg-accent/15 text-accent',
  monsoon_prep: 'bg-warning/15 text-warning',
  other: 'bg-surface-light text-text-secondary',
  insurance: 'bg-cyan/15 text-cyan',
  accessory: 'bg-accent/15 text-accent',
  fine: 'bg-danger/15 text-danger',
  cleaning: 'bg-success/15 text-success',
};

const statusVariants = {
  ok: 'bg-success/15 text-success border border-success/20',
  due_soon: 'bg-warning/15 text-warning border border-warning/20',
  overdue: 'bg-danger/15 text-danger border border-danger/20 animate-pulse-glow',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium
        ${badgeVariants[variant] || badgeVariants.default} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, label, className = '' }) {
  const dots = {
    ok: '🟢',
    due_soon: '🟡',
    overdue: '🔴',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
        ${statusVariants[status] || statusVariants.ok} ${className}`}
    >
      <span>{dots[status]}</span>
      {label}
    </span>
  );
}
