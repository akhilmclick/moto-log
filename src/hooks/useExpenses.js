import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useExpenses(vehicleId) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = useCallback(async () => {
    if (!vehicleId) {
      setExpenses([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching expenses:', error);
    }
    setExpenses(data || []);
    setLoading(false);
  }, [vehicleId]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = useCallback(
    async (expenseData) => {
      const { data, error } = await supabase
        .from('expenses')
        .insert([{ ...expenseData, vehicle_id: vehicleId }])
        .select()
        .single();

      if (error) throw error;
      setExpenses((prev) => [data, ...prev]);
      return data;
    },
    [vehicleId]
  );

  const updateExpense = useCallback(async (id, expenseData) => {
    const { data, error } = await supabase
      .from('expenses')
      .update(expenseData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    setExpenses((prev) => prev.map((e) => (e.id === id ? data : e)));
    return data;
  }, []);

  const deleteExpense = useCallback(async (id) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (error) throw error;
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return {
    expenses,
    loading,
    addExpense,
    updateExpense,
    deleteExpense,
    refetch: fetchExpenses,
  };
}
