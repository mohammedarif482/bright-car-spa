// src/hooks/useVans.js
import { useState, useEffect } from 'react';
import { getVans, getVanStats } from '../services/vanService';

export const useVans = (filters = {}) => {
  const [vans, setVans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    maintenance: 0,
    offline: 0
  });

  useEffect(() => {
    fetchVans();
    fetchStats();
  }, [filters]);

  const fetchVans = async () => {
    try {
      setLoading(true);
      setError(null);
      const vansData = await getVans(filters);
      setVans(vansData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching vans:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const statsData = await getVanStats();
      setStats(statsData);
    } catch (err) {
      console.error('Error fetching van stats:', err);
    }
  };

  const refreshVans = () => {
    fetchVans();
    fetchStats();
  };

  return {
    vans,
    loading,
    error,
    stats,
    refreshVans
  };
};

