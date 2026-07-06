import { differenceInDays } from 'date-fns';

/**
 * Calculate mileage (km/L) for each fill-up.
 * Only computes between consecutive full-tank entries.
 *
 * Logic: For two consecutive full-tank entries A → B:
 *   distance = B.odometer - A.odometer
 *   mileage  = distance / B.liters_filled
 */
export function calculateMileagePerFillUp(fuelLogs) {
  // Sort ascending by odometer so we process in order
  const fullTankLogs = fuelLogs
    .filter((log) => log.is_full_tank)
    .sort((a, b) => a.odometer_reading - b.odometer_reading);

  if (fullTankLogs.length < 2) return [];

  const results = [];
  for (let i = 1; i < fullTankLogs.length; i++) {
    const prev = fullTankLogs[i - 1];
    const curr = fullTankLogs[i];
    const distance = curr.odometer_reading - prev.odometer_reading;
    if (distance > 0 && curr.liters_filled > 0) {
      results.push({
        date: curr.date,
        kmPerLiter: parseFloat((distance / curr.liters_filled).toFixed(2)),
        distance,
        liters: curr.liters_filled,
        odometerReading: curr.odometer_reading,
      });
    }
  }
  return results;
}

/**
 * Rolling average of all mileage entries (km/L).
 */
export function calculateRollingAverageMileage(mileageEntries) {
  if (!mileageEntries.length) return 0;
  const sum = mileageEntries.reduce((acc, e) => acc + e.kmPerLiter, 0);
  return parseFloat((sum / mileageEntries.length).toFixed(2));
}

/**
 * Total distance = latest odometer reading - earliest odometer reading.
 */
export function calculateTotalDistance(fuelLogs, serviceLogs) {
  const allOdos = [
    ...fuelLogs.map((l) => l.odometer_reading),
    ...serviceLogs.map((l) => l.odometer_reading),
  ].filter((o) => o != null && o > 0);

  if (allOdos.length < 2) return 0;
  return Math.max(...allOdos) - Math.min(...allOdos);
}

/**
 * Get the current (latest) odometer reading.
 */
export function getLatestOdometer(fuelLogs, serviceLogs) {
  const allOdos = [
    ...fuelLogs.map((l) => l.odometer_reading),
    ...serviceLogs.map((l) => l.odometer_reading),
  ].filter((o) => o != null && o > 0);

  return allOdos.length ? Math.max(...allOdos) : 0;
}

/**
 * Total Cost of Ownership =
 *   purchase_price + all fuel costs + all service costs + all expenses
 */
export function calculateTotalCost(vehicle, fuelLogs, serviceLogs, expenses) {
  const purchasePrice = Number(vehicle?.purchase_price) || 0;
  const fuelCost = fuelLogs.reduce((s, l) => s + Number(l.cost || 0), 0);
  const serviceCost = serviceLogs.reduce((s, l) => s + Number(l.cost || 0), 0);
  const expenseCost = expenses.reduce((s, l) => s + Number(l.amount || 0), 0);
  return purchasePrice + fuelCost + serviceCost + expenseCost;
}

/**
 * Cost per KM = totalCost / totalDistance
 */
export function calculateCostPerKm(totalCost, totalDistance) {
  if (totalDistance <= 0) return 0;
  return parseFloat((totalCost / totalDistance).toFixed(2));
}

/**
 * Next Service Due status.
 * Looks at the latest service log entry with next_due_odometer or next_due_date.
 *
 * Returns: { status: 'ok' | 'due_soon' | 'overdue', label, detail }
 *
 * Thresholds:
 *   - Overdue: current odo >= next_due_odo OR today >= next_due_date
 *   - Due Soon: within 500 km OR within 30 days
 *   - OK: otherwise
 */
export function getNextServiceDueStatus(serviceLogs, currentOdometer) {
  const today = new Date();

  // Find services with due info, sorted by date desc
  const withDue = serviceLogs
    .filter((s) => s.next_due_odometer || s.next_due_date)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (withDue.length === 0) {
    return {
      status: 'ok',
      label: 'OK',
      detail: 'No service schedule set',
      nextOdo: null,
      nextDate: null,
    };
  }

  const latest = withDue[0];
  const nextOdo = latest.next_due_odometer ? Number(latest.next_due_odometer) : null;
  const nextDate = latest.next_due_date ? new Date(latest.next_due_date) : null;

  let isOverdueByOdo = false;
  let isDueSoonByOdo = false;
  let isOverdueByDate = false;
  let isDueSoonByDate = false;

  if (nextOdo && currentOdometer > 0) {
    const odometerDiff = nextOdo - currentOdometer;
    if (odometerDiff <= 0) isOverdueByOdo = true;
    else if (odometerDiff <= 500) isDueSoonByOdo = true;
  }

  if (nextDate) {
    const daysDiff = differenceInDays(nextDate, today);
    if (daysDiff <= 0) isOverdueByDate = true;
    else if (daysDiff <= 30) isDueSoonByDate = true;
  }

  if (isOverdueByOdo || isOverdueByDate) {
    const details = [];
    if (isOverdueByOdo) details.push(`Odometer past ${nextOdo?.toLocaleString()} km`);
    if (isOverdueByDate) details.push(`Date past ${nextDate?.toLocaleDateString()}`);
    return {
      status: 'overdue',
      label: 'Overdue',
      detail: details.join(' • '),
      nextOdo,
      nextDate: latest.next_due_date,
    };
  }

  if (isDueSoonByOdo || isDueSoonByDate) {
    const details = [];
    if (nextOdo) details.push(`${(nextOdo - currentOdometer).toLocaleString()} km remaining`);
    if (nextDate) details.push(`${differenceInDays(nextDate, today)} days remaining`);
    return {
      status: 'due_soon',
      label: 'Due Soon',
      detail: details.join(' • '),
      nextOdo,
      nextDate: latest.next_due_date,
    };
  }

  const details = [];
  if (nextOdo) details.push(`Next at ${nextOdo.toLocaleString()} km`);
  if (nextDate) details.push(`Due ${nextDate.toLocaleDateString()}`);
  return {
    status: 'ok',
    label: 'OK',
    detail: details.join(' • '),
    nextOdo,
    nextDate: latest.next_due_date,
  };
}

/**
 * Monthly spend breakdown for charts.
 * Returns array of { month: 'Jan 2024', fuel: X, service: Y, expense: Z, total: T }
 */
export function calculateMonthlySpend(fuelLogs, serviceLogs, expenses) {
  const monthMap = {};

  const addToMonth = (dateStr, category, amount) => {
    const d = new Date(dateStr);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!monthMap[key]) {
      monthMap[key] = { month: key, fuel: 0, service: 0, expense: 0, total: 0 };
    }
    monthMap[key][category] += Number(amount || 0);
    monthMap[key].total += Number(amount || 0);
  };

  fuelLogs.forEach((l) => addToMonth(l.date, 'fuel', l.cost));
  serviceLogs.forEach((l) => addToMonth(l.date, 'service', l.cost));
  expenses.forEach((l) => addToMonth(l.date, 'expense', l.amount));

  return Object.values(monthMap)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((item) => ({
      ...item,
      monthLabel: formatMonthLabel(item.month),
    }));
}

function formatMonthLabel(yyyyMM) {
  const [year, month] = yyyyMM.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(month) - 1]} '${year.slice(2)}`;
}

/**
 * Format INR currency.
 */
export function formatINR(amount) {
  if (amount == null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format INR with decimal for detailed views.
 */
export function formatINRDetailed(amount) {
  if (amount == null || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
