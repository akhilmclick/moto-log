import { Plus } from 'lucide-react';

export function FAB({ onClick, icon: Icon = Plus, label = 'Add', className = '' }) {
  return (
    <button
      onClick={onClick}
      className={`fixed bottom-24 right-5 z-40
        gradient-accent rounded-2xl shadow-2xl shadow-accent/30
        flex items-center gap-2 px-5 py-3.5
        text-white font-semibold text-sm
        active:scale-95 transition-all duration-200
        hover:shadow-accent/40 animate-scale-in
        ${className}`}
      aria-label={label}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );
}
