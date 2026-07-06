import { useState } from 'react';
import { useVehicle } from '../hooks/useVehicle';
import { useServiceLogs } from '../hooks/useServiceLogs';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { FAB } from '../components/ui/FAB';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ServiceForm } from '../components/ServiceForm';
import { useToast } from '../components/ui/Toast';
import { formatINR } from '../lib/calculations';
import { format } from 'date-fns';
import {
  Wrench, Gauge, Calendar, Pencil, Trash2, Clock,
} from 'lucide-react';

const serviceTypeLabels = {
  routine: 'Routine',
  repair: 'Repair',
  monsoon_prep: 'Monsoon Prep',
  other: 'Other',
};

export function ServiceLog() {
  const { vehicle } = useVehicle();
  const { serviceLogs, addServiceLog, updateServiceLog, deleteServiceLog } = useServiceLogs(vehicle?.id);
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleSubmit = async (data) => {
    if (editingLog) {
      await updateServiceLog(editingLog.id, data);
    } else {
      await addServiceLog(data);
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
      await deleteServiceLog(id);
      addToast('Service log deleted', 'success');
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
        <div className="w-10 h-10 rounded-xl bg-cyan/15 flex items-center justify-center">
          <Wrench size={20} className="text-cyan" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-text-primary">Service Log</h2>
          <p className="text-xs text-text-muted">{serviceLogs.length} entries</p>
        </div>
      </div>

      {/* List */}
      {serviceLogs.length === 0 ? (
        <EmptyState type="service" />
      ) : (
        <div className="space-y-3 stagger-children">
          {serviceLogs.map((log) => (
            <Card key={log.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  {/* Date + type badge */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-text-primary">
                      {format(new Date(log.date), 'dd MMM yyyy')}
                    </span>
                    <Badge variant={log.service_type}>
                      {serviceTypeLabels[log.service_type] || log.service_type}
                    </Badge>
                  </div>

                  {/* Info */}
                  <div className="flex items-center gap-4 mb-2">
                    <div className="flex items-center gap-1.5">
                      <Gauge size={13} className="text-text-muted" />
                      <span className="text-xs text-text-secondary">
                        {Number(log.odometer_reading).toLocaleString('en-IN')} km
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-cyan">{formatINR(log.cost)}</span>
                  </div>

                  {/* Items serviced chips */}
                  {log.items_serviced?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {log.items_serviced.map((item) => (
                        <span
                          key={item}
                          className="px-2 py-0.5 rounded-md bg-surface-light text-[10px] text-text-secondary"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Next due info */}
                  {(log.next_due_odometer || log.next_due_date) && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <Clock size={11} className="text-warning shrink-0" />
                      <span className="text-[10px] text-warning">
                        Next due:
                        {log.next_due_odometer && ` ${Number(log.next_due_odometer).toLocaleString('en-IN')} km`}
                        {log.next_due_odometer && log.next_due_date && ' or '}
                        {log.next_due_date && ` ${format(new Date(log.next_due_date), 'dd MMM yyyy')}`}
                      </span>
                    </div>
                  )}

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
          ))}
        </div>
      )}

      {/* FAB */}
      <FAB onClick={() => setShowForm(true)} label="Add Service" />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingLog ? 'Edit Service Entry' : 'New Service Entry'}
        size="large"
      >
        <ServiceForm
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
          This service log entry will be permanently deleted. This action cannot be undone.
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
