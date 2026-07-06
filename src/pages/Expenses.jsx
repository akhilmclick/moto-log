import { useState } from 'react';
import { useVehicle } from '../hooks/useVehicle';
import { useExpenses } from '../hooks/useExpenses';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { FAB } from '../components/ui/FAB';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ExpenseForm } from '../components/ExpenseForm';
import { useToast } from '../components/ui/Toast';
import { formatINR } from '../lib/calculations';
import { format } from 'date-fns';
import { Receipt, Pencil, Trash2 } from 'lucide-react';

const categoryLabels = {
  insurance: 'Insurance',
  accessory: 'Accessory',
  fine: 'Fine / Challan',
  cleaning: 'Cleaning',
  other: 'Other',
};

const categoryIcons = {
  insurance: '🛡️',
  accessory: '🔧',
  fine: '📋',
  cleaning: '✨',
  other: '📦',
};

export function Expenses() {
  const { vehicle } = useVehicle();
  const { expenses, addExpense, updateExpense, deleteExpense } = useExpenses(vehicle?.id);
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleSubmit = async (data) => {
    if (editingExpense) {
      await updateExpense(editingExpense.id, data);
    } else {
      await addExpense(data);
    }
    setShowForm(false);
    setEditingExpense(null);
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteExpense(id);
      addToast('Expense deleted', 'success');
      setDeletingId(null);
    } catch (err) {
      addToast('Failed to delete', 'error');
    }
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  // Calculate total
  const total = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <div className="px-4 py-5 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#8b5cf6]/15 flex items-center justify-center">
            <Receipt size={20} className="text-[#8b5cf6]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text-primary">Expenses</h2>
            <p className="text-xs text-text-muted">{expenses.length} entries</p>
          </div>
        </div>
        {total > 0 && (
          <div className="text-right">
            <p className="text-xs text-text-muted">Total</p>
            <p className="text-sm font-bold text-text-primary">{formatINR(total)}</p>
          </div>
        )}
      </div>

      {/* List */}
      {expenses.length === 0 ? (
        <EmptyState type="expenses" />
      ) : (
        <div className="space-y-3 stagger-children">
          {expenses.map((expense) => (
            <Card key={expense.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-light flex items-center justify-center text-lg shrink-0">
                    {categoryIcons[expense.category] || '📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-text-primary">
                        {formatINR(expense.amount)}
                      </span>
                      <Badge variant={expense.category}>
                        {categoryLabels[expense.category] || expense.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-text-muted">
                      {format(new Date(expense.date), 'dd MMM yyyy')}
                    </p>
                    {expense.notes && (
                      <p className="text-[10px] text-text-muted mt-0.5 truncate">{expense.notes}</p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 ml-2 shrink-0">
                  <button
                    onClick={() => handleEdit(expense)}
                    className="p-2 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeletingId(expense.id)}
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
      <FAB onClick={() => setShowForm(true)} label="Add Expense" />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingExpense ? 'Edit Expense' : 'New Expense'}
      >
        <ExpenseForm
          initialData={editingExpense}
          onSubmit={handleSubmit}
          onCancel={handleClose}
        />
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Delete Expense?"
      >
        <p className="text-sm text-text-secondary mb-4">
          This expense will be permanently deleted. This action cannot be undone.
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
