import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export function useVehicle() {
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchVehicle = useCallback(async () => {
    if (!user) {
      setVehicle(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching vehicle:', error);
    }
    setVehicle(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchVehicle();
  }, [fetchVehicle]);

  const createVehicle = useCallback(
    async (vehicleData) => {
      const { data, error } = await supabase
        .from('vehicles')
        .insert([{ ...vehicleData, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      setVehicle(data);
      return data;
    },
    [user]
  );

  const updateVehicle = useCallback(
    async (id, vehicleData) => {
      const { data, error } = await supabase
        .from('vehicles')
        .update(vehicleData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setVehicle(data);
      return data;
    },
    []
  );

  return { vehicle, loading, createVehicle, updateVehicle, refetch: fetchVehicle };
}
