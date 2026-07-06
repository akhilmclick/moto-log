import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'gradient-accent text-white shadow-lg shadow-accent/20 hover:shadow-accent/30 active:scale-[0.97]',
  secondary:
    'bg-surface hover:bg-surface-hover text-text-primary border border-border active:scale-[0.97]',
  ghost:
    'bg-transparent hover:bg-surface text-text-secondary hover:text-text-primary',
  danger:
    'bg-danger/10 text-danger hover:bg-danger/20 border border-danger/20 active:scale-[0.97]',
  outline:
    'bg-transparent border border-border-light text-text-primary hover:bg-surface active:scale-[0.97]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
  full: 'w-full px-4 py-3 text-base rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer
        ${variants[variant]} ${sizes[size]}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
        ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}
