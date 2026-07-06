import { useState } from 'react';
import { useVehicle } from '../hooks/useVehicle';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { Bike, Calendar, IndianRupee } from 'lucide-react';

export function VehicleSetup() {
  const { createVehicle } = useVehicle();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    make: '',
    model: '',
    registration_number: '',
    purchase_date: '',
    purchase_price: '',
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Give your bike a name!', 'error');
      return;
    }

    setLoading(true);
    try {
      await createVehicle({
        name: form.name.trim(),
        make: form.make.trim() || null,
        model: form.model.trim() || null,
        registration_number: form.registration_number.trim() || null,
        purchase_date: form.purchase_date || null,
        purchase_price: form.purchase_price ? Number(form.purchase_price) : null,
      });
      addToast('Ride registered! 🏍️', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to register vehicle', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 bg-grid-pattern relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 -left-32 w-64 h-64 rounded-full bg-accent/10 blur-[100px]" />
      <div className="absolute bottom-1/3 -right-32 w-64 h-64 rounded-full bg-cyan/10 blur-[100px]" />

      <div className="w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl gradient-accent flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-accent/30">
            <Bike size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Register Your Ride</h1>
          <p className="text-sm text-text-muted">Tell us about your motorcycle to get started</p>
        </div>

        {/* Form */}
        <div className="glass rounded-3xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Bike Name *"
              placeholder="e.g. Thunder, Beast, My R15"
              value={form.name}
              onChange={handleChange('name')}
              icon={Bike}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Make"
                placeholder="e.g. Yamaha"
                value={form.make}
                onChange={handleChange('make')}
              />
              <Input
                label="Model"
                placeholder="e.g. R15 V4"
                value={form.model}
                onChange={handleChange('model')}
              />
            </div>

            <Input
              label="Registration Number"
              placeholder="e.g. KA 01 AB 1234"
              value={form.registration_number}
              onChange={handleChange('registration_number')}
              style={{ textTransform: 'uppercase' }}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Purchase Date"
                type="date"
                value={form.purchase_date}
                onChange={handleChange('purchase_date')}
                icon={Calendar}
              />
              <Input
                label="Purchase Price (₹)"
                type="number"
                placeholder="e.g. 175000"
                value={form.purchase_price}
                onChange={handleChange('purchase_price')}
                inputMode="decimal"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" size="full" loading={loading}>
                🏍️ Let's Ride!
              </Button>
            </div>
          </form>
        </div>

        <p className="text-center text-[10px] text-text-muted/40 mt-6">
          Only name is required. You can update other details later.
        </p>
      </div>
    </div>
  );
}
