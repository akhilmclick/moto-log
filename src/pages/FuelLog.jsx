import { useState, useMemo } from 'react';
import { useVehicle } from '../hooks/useVehicle';
import { useFuelLogs } from '../hooks/useFuelLogs';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { FAB } from '../components/ui/FAB';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FuelForm } from '../components/FuelForm';
import { useToast } from '../components/ui/Toast';
import { calculateMileagePerFillUp, formatINR } from '../lib/calculations';
import { format } from 'date-fns';
import {
  Fuel, MapPin, Gauge, Calendar, Droplets, Pencil, Trash2,
} from 'lucide-react';

export function FuelLog() {
  const { vehicle } = useVehicle();
  const { fuelLogs, addFuelLog, updateFuelLog, deleteFuelLog } = useFuelLogs(vehicle?.id);
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Build a mileage lookup map: odometerReading → kmPerLiter
  const mileageMap = useMemo(() => {
    const entries = calculateMileagePerFillUp(fuelLogs);
    const map = {};
    entries.forEach((e) => {
      map[e.odometerReading] = e.kmPerLiter;
    });
    return map;
  }, [fuelLogs]);

  const handleSubmit = async (data) => {
    if (editingLog) {
      await updateFuelLog(editingLog.id, data);
    } else {
      await addFuelLog(data);
    }
    setShowForm(false);
    setEditingLog(null);
  };

  const handleEdit = (log) => {
    setEditingLog(log);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteFuelLog(id);
      addToast('Fuel log deleted', 'success');
      setDeletingId(null);
    } catch (err) {
      addToast('Failed to delete', 'error');
    }
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingLog(null);
  };

  return (
    <div className="px-4 py-5 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 animate-fade-in">
        <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
          <Fuel size={20} className="text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-text-primary">Fuel Log</h2>
          <p className="text-xs text-text-muted">{fuelLogs.length} entries</p>
        </div>
      </div>

      {/* List */}
      {fuelLogs.length === 0 ? (
        <EmptyState type="fuel" />
      ) : (
        <div className="space-y-3 stagger-children">
          {fuelLogs.map((log) => {
            const mileage = mileageMap[log.odometer_reading];
            return (
              <Card key={log.id} className="relative group">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    {/* Date + badges row */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-text-primary">
                        {format(new Date(log.date), 'dd MMM yyyy')}
                      </span>
                      {log.is_full_tank && (
                        <Badge variant="accent">Full</Badge>
                      )}
                      {!log.is_full_tank && (
                        <Badge variant="default">Partial</Badge>
                      )}
                    </div>

                    {/* Info grid */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <Gauge size={13} className="text-text-muted shrink-0" />
                        <span className="text-xs text-text-secondary">
                          {Number(log.odometer_reading).toLocaleString('en-IN')} km
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Droplets size={13} className="text-text-muted shrink-0" />
                        <span className="text-xs text-text-secondary">
                          {Number(log.liters_filled).toFixed(2)} L
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-accent">{formatINR(log.cost)}</span>
                      </div>
                      {mileage && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold gradient-accent-text">{mileage} km/L</span>
                        </div>
                      )}
                    </div>

                    {/* Station */}
                    {log.station && (
                      <div className="flex items-center gap-1 mt-2">
                        <MapPin size={11} className="text-text-muted shrink-0" />
                        <span className="text-[10px] text-text-muted truncate">{log.station}</span>
                      </div>
                    )}

                    {/* Notes */}
                    {log.notes && (
                      <p className="text-[10px] text-text-muted mt-1 truncate">{log.notes}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 ml-2 shrink-0">
                    <button
                      onClick={() => handleEdit(log)}
                      className="p-2 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeletingId(log.id)}
                      className="p-2 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* FAB */}
      <FAB onClick={() => setShowForm(true)} label="Add Fill-up" />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingLog ? 'Edit Fuel Entry' : 'New Fuel Entry'}
      >
        <FuelForm
          initialData={editingLog}
          onSubmit={handleSubmit}
          onCancel={handleClose}
        />
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Delete Entry?"
      >
        <p className="text-sm text-text-secondary mb-4">
          This fuel log entry will be permanently deleted. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" size="full" onClick={() => setDeletingId(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="full" onClick={() => handleDelete(deletingId)}>
            Delete
          </Button>
        </div>
      </Modal>

      <div className="h-4" />
    </div>
  );
}
