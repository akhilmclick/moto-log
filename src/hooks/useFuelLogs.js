import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useFuelLogs(vehicleId) {
  const [fuelLogs, setFuelLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFuelLogs = useCallback(async () => {
    if (!vehicleId) {
      setFuelLogs([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('fuel_logs')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching fuel logs:', error);
    }
    setFuelLogs(data || []);
    setLoading(false);
  }, [vehicleId]);

  useEffect(() => {
    fetchFuelLogs();
  }, [fetchFuelLogs]);

  const addFuelLog = useCallback(
    async (logData) => {
      const { data, error } = await supabase
        .from('fuel_logs')
        .insert([{ ...logData, vehicle_id: vehicleId }])
        .select()
        .single();

      if (error) throw error;
      setFuelLogs((prev) => [data, ...prev]);
      return data;
    },
    [vehicleId]
  );

  const updateFuelLog = useCallback(async (id, logData) => {
    const { data, error } = await supabase
      .from('fuel_logs')
      .update(logData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    setFuelLogs((prev) => prev.map((l) => (l.id === id ? data : l)));
    return data;
  }, []);

  const deleteFuelLog = useCallback(async (id) => {
    const { error } = await supabase.from('fuel_logs').delete().eq('id', id);
    if (error) throw error;
    setFuelLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  return { fuelLogs, loading, addFuelLog, updateFuelLog, deleteFuelLog, refetch: fetchFuelLogs };
}
