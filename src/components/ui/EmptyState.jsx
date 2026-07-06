import { Fuel, Wrench, Receipt, Bike } from 'lucide-react';

const emptyStates = {
  fuel: {
    icon: Fuel,
    title: 'No fuel logs yet',
    description: 'Start tracking your fill-ups to see mileage trends and fuel costs.',
  },
  service: {
    icon: Wrench,
    title: 'No service records',
    description: 'Log your first service or maintenance to keep track of your bike\'s health.',
  },
  expenses: {
    icon: Receipt,
    title: 'No expenses logged',
    description: 'Add insurance, accessories, fines, or other expenses to track total cost of ownership.',
  },
  vehicle: {
    icon: Bike,
    title: 'Set up your ride',
    description: 'Register your motorcycle to start tracking everything.',
  },
};

export function EmptyState({ type = 'fuel', className = '' }) {
  const state = emptyStates[type] || emptyStates.fuel;
  const Icon = state.icon;

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-6 animate-fade-in ${className}`}>
      <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mb-4">
        <Icon size={28} className="text-text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-1">{state.title}</h3>
      <p className="text-sm text-text-muted text-center max-w-[250px]">{state.description}</p>
    </div>
  );
}
