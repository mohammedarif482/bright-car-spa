// src/hooks/useServices.js
import { useState, useEffect } from 'react';
import { getServices, getPackages } from '../services/adminService';
import { toast } from 'react-toastify';

export const useServices = (includeInactive = false) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchServices();
  }, [includeInactive]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);
      const servicesData = await getServices(includeInactive);
      setServices(servicesData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching services:', err);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  return {
    services,
    loading,
    error,
    refresh: fetchServices
  };
};

export const usePackages = (includeInactive = false) => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPackages();
  }, [includeInactive]);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError(null);
      const packagesData = await getPackages(includeInactive);
      setPackages(packagesData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching packages:', err);
      toast.error('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    try {
      setError(null);
      const packagesData = await getPackages(includeInactive);
      setPackages(packagesData);
    } catch (err) {
      setError(err.message);
      console.error('Error refreshing packages:', err);
      // Don't show toast error for refresh to avoid spam
    }
  };

  return {
    packages,
    loading,
    error,
    refresh
  };
};

export const useServicesAndPackages = () => {
  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const { packages, loading: packagesLoading, error: packagesError } = usePackages();

  return {
    services,
    packages,
    loading: servicesLoading || packagesLoading,
    error: servicesError || packagesError
  };
};