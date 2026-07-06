import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useServiceLogs(vehicleId) {
  const [serviceLogs, setServiceLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchServiceLogs = useCallback(async () => {
    if (!vehicleId) {
      setServiceLogs([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('service_logs')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching service logs:', error);
    }
    setServiceLogs(data || []);
    setLoading(false);
  }, [vehicleId]);

  useEffect(() => {
    fetchServiceLogs();
  }, [fetchServiceLogs]);

  const addServiceLog = useCallback(
    async (logData) => {
      const { data, error } = await supabase
        .from('service_logs')
        .insert([{ ...logData, vehicle_id: vehicleId }])
        .select()
        .single();

      if (error) throw error;
      setServiceLogs((prev) => [data, ...prev]);
      return data;
    },
    [vehicleId]
  );

  const updateServiceLog = useCallback(async (id, logData) => {
    const { data, error } = await supabase
      .from('service_logs')
      .update(logData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    setServiceLogs((prev) => prev.map((l) => (l.id === id ? data : l)));
    return data;
  }, []);

  const deleteServiceLog = useCallback(async (id) => {
    const { error } = await supabase.from('service_logs').delete().eq('id', id);
    if (error) throw error;
    setServiceLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  return {
    serviceLogs,
    loading,
    addServiceLog,
    updateServiceLog,
    deleteServiceLog,
    refetch: fetchServiceLogs,
  };
}
