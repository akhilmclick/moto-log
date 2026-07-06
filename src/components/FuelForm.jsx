import { useState, useEffect } from 'react';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { useToast } from './ui/Toast';
import { Fuel, MapPin } from 'lucide-react';
import { format } from 'date-fns';

const fuelTypeOptions = [
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'ev', label: 'Electric' },
];

export function FuelForm({ initialData, onSubmit, onCancel }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    odometer_reading: '',
    liters_filled: '',
    cost: '',
    fuel_type: 'petrol',
    is_full_tank: true,
    station: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        date: initialData.date || format(new Date(), 'yyyy-MM-dd'),
        odometer_reading: initialData.odometer_reading?.toString() || '',
        liters_filled: initialData.liters_filled?.toString() || '',
        cost: initialData.cost?.toString() || '',
        fuel_type: initialData.fuel_type || 'petrol',
        is_full_tank: initialData.is_full_tank ?? true,
        station: initialData.station || '',
        notes: initialData.notes || '',
      });
    }
  }, [initialData]);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.date) newErrors.date = 'Date is required';
    if (!form.odometer_reading || Number(form.odometer_reading) <= 0)
      newErrors.odometer_reading = 'Valid odometer reading is required';
    if (!form.liters_filled || Number(form.liters_filled) <= 0)
      newErrors.liters_filled = 'Valid liters filled is required';
    if (!form.cost || Number(form.cost) <= 0)
      newErrors.cost = 'Valid cost is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit({
        date: form.date,
        odometer_reading: Number(form.odometer_reading),
        liters_filled: Number(form.liters_filled),
        cost: Number(form.cost),
        fuel_type: form.fuel_type,
        is_full_tank: form.is_full_tank,
        station: form.station || null,
        notes: form.notes || null,
      });
      addToast(initialData ? 'Fuel log updated!' : 'Fuel log added!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Date"
          type="date"
          value={form.date}
          onChange={handleChange('date')}
          error={errors.date}
        />
        <Input
          label="Odometer (km)"
          type="number"
          placeholder="e.g. 15230"
          value={form.odometer_reading}
          onChange={handleChange('odometer_reading')}
          error={errors.odometer_reading}
          inputMode="decimal"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Liters Filled"
          type="number"
          step="0.01"
          placeholder="e.g. 5.2"
          value={form.liters_filled}
          onChange={handleChange('liters_filled')}
          error={errors.liters_filled}
          icon={Fuel}
          inputMode="decimal"
        />
        <Input
          label="Cost (₹)"
          type="number"
          step="0.01"
          placeholder="e.g. 540"
          value={form.cost}
          onChange={handleChange('cost')}
          error={errors.cost}
          inputMode="decimal"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Fuel Type"
          options={fuelTypeOptions}
          value={form.fuel_type}
          onChange={handleChange('fuel_type')}
          placeholder=""
        />
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <div className="relative">
              <input
                type="checkbox"
                checked={form.is_full_tank}
                onChange={handleChange('is_full_tank')}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-surface-light rounded-full peer-checked:bg-accent transition-colors duration-200" />
              <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-200 peer-checked:translate-x-5" />
            </div>
            <span className="text-sm text-text-secondary">Full Tank</span>
          </label>
        </div>
      </div>

      <Input
        label="Station"
        placeholder="e.g. HP Pump, MG Road"
        value={form.station}
        onChange={handleChange('station')}
        icon={MapPin}
      />

      <Textarea
        label="Notes"
        placeholder="Any additional notes..."
        value={form.notes}
        onChange={handleChange('notes')}
      />

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" size="full" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="full" loading={loading}>
          {initialData ? 'Update' : 'Add Entry'}
        </Button>
      </div>
    </form>
  );
}
