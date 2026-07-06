import { useMemo } from 'react';
import { useVehicle } from '../hooks/useVehicle';
import { useFuelLogs } from '../hooks/useFuelLogs';
import { useServiceLogs } from '../hooks/useServiceLogs';
import { useExpenses } from '../hooks/useExpenses';
import { Card, CardTitle, CardValue, CardDetail } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { MileageTrend } from '../components/charts/MileageTrend';
import { MonthlySpend } from '../components/charts/MonthlySpend';
import {
  calculateMileagePerFillUp,
  calculateRollingAverageMileage,
  calculateTotalDistance,
  calculateTotalCost,
  calculateCostPerKm,
  getLatestOdometer,
  getNextServiceDueStatus,
  calculateMonthlySpend,
  formatINR,
} from '../lib/calculations';
import {
  Route, Gauge, Wallet, TrendingUp, Wrench, Fuel, ChevronRight, Bike,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Dashboard() {
  const { vehicle } = useVehicle();
  const { fuelLogs } = useFuelLogs(vehicle?.id);
  const { serviceLogs } = useServiceLogs(vehicle?.id);
  const { expenses } = useExpenses(vehicle?.id);
  const navigate = useNavigate();

  const mileageEntries = useMemo(() => calculateMileagePerFillUp(fuelLogs), [fuelLogs]);
  const avgMileage = useMemo(() => calculateRollingAverageMileage(mileageEntries), [mileageEntries]);
  const totalDistance = useMemo(() => calculateTotalDistance(fuelLogs, serviceLogs), [fuelLogs, serviceLogs]);
  const totalCost = useMemo(() => calculateTotalCost(vehicle, fuelLogs, serviceLogs, expenses), [vehicle, fuelLogs, serviceLogs, expenses]);
  const costPerKm = useMemo(() => calculateCostPerKm(totalCost, totalDistance), [totalCost, totalDistance]);
  const latestOdo = useMemo(() => getLatestOdometer(fuelLogs, serviceLogs), [fuelLogs, serviceLogs]);
  const serviceStatus = useMemo(() => getNextServiceDueStatus(serviceLogs, latestOdo), [serviceLogs, latestOdo]);
  const monthlySpend = useMemo(() => calculateMonthlySpend(fuelLogs, serviceLogs, expenses), [fuelLogs, serviceLogs, expenses]);

  return (
    <div className="px-4 py-5 space-y-5 max-w-lg mx-auto">
      {/* Vehicle Header */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center shadow-lg shadow-accent/20">
            <Bike size={22} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text-primary">{vehicle?.name || 'My Bike'}</h2>
            <p className="text-xs text-text-muted">
              {[vehicle?.make, vehicle?.model].filter(Boolean).join(' ') || 'Your motorcycle'}
              {vehicle?.registration_number ? ` • ${vehicle.registration_number}` : ''}
            </p>
          </div>
        </div>
        {latestOdo > 0 && (
          <p className="text-xs text-text-muted mt-2 ml-[52px]">
            Odometer: {latestOdo.toLocaleString('en-IN')} km
          </p>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 stagger-children">
        <Card>
          <CardTitle>
            <span className="flex items-center gap-1.5">
              <Route size={14} className="text-accent" /> Distance
            </span>
          </CardTitle>
          <CardValue>{totalDistance > 0 ? totalDistance.toLocaleString('en-IN') : '—'}</CardValue>
          <CardDetail>km tracked</CardDetail>
        </Card>

        <Card>
          <CardTitle>
            <span className="flex items-center gap-1.5">
              <Gauge size={14} className="text-cyan" /> Avg Mileage
            </span>
          </CardTitle>
          <CardValue className="gradient-accent-text">{avgMileage > 0 ? avgMileage : '—'}</CardValue>
          <CardDetail>km/L</CardDetail>
        </Card>

        <Card>
          <CardTitle>
            <span className="flex items-center gap-1.5">
              <Wallet size={14} className="text-accent" /> Total Cost
            </span>
          </CardTitle>
          <CardValue className="text-lg">{formatINR(totalCost)}</CardValue>
          <CardDetail>cost of ownership</CardDetail>
        </Card>

        <Card>
          <CardTitle>
            <span className="flex items-center gap-1.5">
              <TrendingUp size={14} className="text-cyan" /> Cost/KM
            </span>
          </CardTitle>
          <CardValue>{costPerKm > 0 ? `₹${costPerKm}` : '—'}</CardValue>
          <CardDetail>per kilometer</CardDetail>
        </Card>
      </div>

      {/* Service Status */}
      <Card
        className="animate-fade-in cursor-pointer"
        style={{ animationDelay: '0.25s' }}
        onClick={() => navigate('/service')}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-light flex items-center justify-center">
              <Wrench size={20} className="text-text-secondary" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">Next Service</p>
              <p className="text-xs text-text-muted">{serviceStatus.detail}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={serviceStatus.status} label={serviceStatus.label} />
            <ChevronRight size={16} className="text-text-muted" />
          </div>
        </div>
      </Card>

      {/* Quick Stats Bar */}
      <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div
          className="flex-1 glass-light rounded-xl px-3 py-2.5 flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
          onClick={() => navigate('/fuel')}
        >
          <Fuel size={16} className="text-accent" />
          <div>
            <p className="text-xs text-text-muted">Fill-ups</p>
            <p className="text-sm font-bold text-text-primary">{fuelLogs.length}</p>
          </div>
        </div>
        <div
          className="flex-1 glass-light rounded-xl px-3 py-2.5 flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
          onClick={() => navigate('/service')}
        >
          <Wrench size={16} className="text-cyan" />
          <div>
            <p className="text-xs text-text-muted">Services</p>
            <p className="text-sm font-bold text-text-primary">{serviceLogs.length}</p>
          </div>
        </div>
        <div
          className="flex-1 glass-light rounded-xl px-3 py-2.5 flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
          onClick={() => navigate('/expenses')}
        >
          <Wallet size={16} className="text-[#8b5cf6]" />
          <div>
            <p className="text-xs text-text-muted">Expenses</p>
            <p className="text-sm font-bold text-text-primary">{expenses.length}</p>
          </div>
        </div>
      </div>

      {/* Mileage Trend Chart */}
      <Card className="animate-fade-in" style={{ animationDelay: '0.35s' }}>
        <CardTitle className="mb-4">
          <span className="flex items-center gap-1.5">
            <TrendingUp size={14} className="text-accent" /> Mileage Trend
          </span>
        </CardTitle>
        <MileageTrend data={mileageEntries} average={avgMileage} />
      </Card>

      {/* Monthly Spend Chart */}
      <Card className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <CardTitle className="mb-4">
          <span className="flex items-center gap-1.5">
            <Wallet size={14} className="text-cyan" /> Monthly Spending
          </span>
        </CardTitle>
        <MonthlySpend data={monthlySpend} />
      </Card>

      {/* Bottom padding for nav */}
      <div className="h-4" />
    </div>
  );
}
