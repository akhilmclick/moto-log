import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, icon: Icon, type = 'text', className = '', ...props },
  ref
) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
            <Icon size={18} />
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={`w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-text-primary
            placeholder:text-text-muted text-sm
            focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50
            transition-all duration-200
            ${Icon ? 'pl-10' : ''}
            ${error ? 'border-danger/50 focus:ring-danger/40' : ''}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, className = '', ...props },
  ref
) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={`w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-text-primary
          placeholder:text-text-muted text-sm resize-none
          focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50
          transition-all duration-200
          ${error ? 'border-danger/50 focus:ring-danger/40' : ''}
        `}
        rows={3}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
});
