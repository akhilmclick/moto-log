import { useState, useEffect } from 'react';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { useToast } from './ui/Toast';
import { X } from 'lucide-react';
import { format } from 'date-fns';

const serviceTypeOptions = [
  { value: 'routine', label: 'Routine Service' },
  { value: 'repair', label: 'Repair' },
  { value: 'monsoon_prep', label: 'Monsoon Prep' },
  { value: 'other', label: 'Other' },
];

const commonItems = [
  'Oil change', 'Chain lube', 'Chain adjust', 'Brake pads', 'Air filter',
  'Spark plug', 'Coolant', 'Tyre change', 'Tyre pressure', 'Battery',
  'Clutch cable', 'Throttle cable', 'General wash', 'Full body inspection',
];

export function ServiceForm({ initialData, onSubmit, onCancel }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [customItem, setCustomItem] = useState('');
  const [form, setForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    odometer_reading: '',
    service_type: 'routine',
    items_serviced: [],
    cost: '',
    next_due_odometer: '',
    next_due_date: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        date: initialData.date || format(new Date(), 'yyyy-MM-dd'),
        odometer_reading: initialData.odometer_reading?.toString() || '',
        service_type: initialData.service_type || 'routine',
        items_serviced: initialData.items_serviced || [],
        cost: initialData.cost?.toString() || '',
        next_due_odometer: initialData.next_due_odometer?.toString() || '',
        next_due_date: initialData.next_due_date || '',
        notes: initialData.notes || '',
      });
    }
  }, [initialData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const toggleItem = (item) => {
    setForm((prev) => ({
      ...prev,
      items_serviced: prev.items_serviced.includes(item)
        ? prev.items_serviced.filter((i) => i !== item)
        : [...prev.items_serviced, item],
    }));
  };

  const addCustomItem = () => {
    const trimmed = customItem.trim();
    if (trimmed && !form.items_serviced.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        items_serviced: [...prev.items_serviced, trimmed],
      }));
      setCustomItem('');
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.date) newErrors.date = 'Date is required';
    if (!form.odometer_reading || Number(form.odometer_reading) <= 0)
      newErrors.odometer_reading = 'Valid odometer reading required';
    if (!form.service_type) newErrors.service_type = 'Service type is required';
    if (!form.cost || Number(form.cost) < 0) newErrors.cost = 'Valid cost is required';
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
        service_type: form.service_type,
        items_serviced: form.items_serviced,
        cost: Number(form.cost),
        next_due_odometer: form.next_due_odometer ? Number(form.next_due_odometer) : null,
        next_due_date: form.next_due_date || null,
        notes: form.notes || null,
      });
      addToast(initialData ? 'Service log updated!' : 'Service log added!', 'success');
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
        <Select
          label="Service Type"
          options={serviceTypeOptions}
          value={form.service_type}
          onChange={handleChange('service_type')}
          error={errors.service_type}
          placeholder=""
        />
        <Input
          label="Cost (₹)"
          type="number"
          step="0.01"
          placeholder="e.g. 1500"
          value={form.cost}
          onChange={handleChange('cost')}
          error={errors.cost}
          inputMode="decimal"
        />
      </div>

      {/* Items serviced — chip selector */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-text-secondary">Items Serviced</label>
        <div className="flex flex-wrap gap-2">
          {commonItems.map((item) => {
            const isSelected = form.items_serviced.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200
                  ${isSelected
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'bg-surface border border-border text-text-secondary hover:border-border-light'
                  }`}
              >
                {item}
              </button>
            );
          })}
          {/* Show custom items not in common list */}
          {form.items_serviced
            .filter((i) => !commonItems.includes(i))
            .map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-cyan/20 text-cyan border border-cyan/30 flex items-center gap-1"
              >
                {item}
                <X size={12} />
              </button>
            ))}
        </div>
        {/* Custom item input */}
        <div className="flex gap-2 mt-2">
          <input
            type="text"
            placeholder="Add custom item..."
            value={customItem}
            onChange={(e) => setCustomItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomItem())}
            className="flex-1 bg-surface border border-border rounded-xl px-3 py-2 text-sm text-text-primary
              placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          <Button type="button" variant="secondary" size="sm" onClick={addCustomItem}>
            Add
          </Button>
        </div>
      </div>

      {/* Next due */}
      <div className="glass-light rounded-xl p-3 space-y-3">
        <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Next Service Due (Optional)</p>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="At Odometer (km)"
            type="number"
            placeholder="e.g. 18000"
            value={form.next_due_odometer}
            onChange={handleChange('next_due_odometer')}
            inputMode="decimal"
          />
          <Input
            label="By Date"
            type="date"
            value={form.next_due_date}
            onChange={handleChange('next_due_date')}
          />
        </div>
      </div>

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
