import { useState, useEffect } from 'react';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { useToast } from './ui/Toast';
import { format } from 'date-fns';

const categoryOptions = [
  { value: 'insurance', label: 'Insurance' },
  { value: 'accessory', label: 'Accessory' },
  { value: 'fine', label: 'Fine / Challan' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'other', label: 'Other' },
];

export function ExpenseForm({ initialData, onSubmit, onCancel }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    category: 'other',
    amount: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        date: initialData.date || format(new Date(), 'yyyy-MM-dd'),
        category: initialData.category || 'other',
        amount: initialData.amount?.toString() || '',
        notes: initialData.notes || '',
      });
    }
  }, [initialData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.date) newErrors.date = 'Date is required';
    if (!form.category) newErrors.category = 'Category is required';
    if (!form.amount || Number(form.amount) <= 0) newErrors.amount = 'Valid amount is required';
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
        category: form.category,
        amount: Number(form.amount),
        notes: form.notes || null,
      });
      addToast(initialData ? 'Expense updated!' : 'Expense added!', 'success');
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
        <Select
          label="Category"
          options={categoryOptions}
          value={form.category}
          onChange={handleChange('category')}
          error={errors.category}
          placeholder=""
        />
      </div>

      <Input
        label="Amount (₹)"
        type="number"
        step="0.01"
        placeholder="e.g. 5000"
        value={form.amount}
        onChange={handleChange('amount')}
        error={errors.amount}
        inputMode="decimal"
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
          {initialData ? 'Update' : 'Add Expense'}
        </Button>
      </div>
    </form>
  );
}
