// src/hooks/useBookings.js
import { useState, useEffect } from 'react';
import { 
  getBookings, 
  getUserBookings, 
  subscribeToBookings,
  createBooking,
  updateBookingStatus,
  cancelBooking
} from '../services/bookingService';
import { useAuth } from './useAuth';
import { toast } from 'react-toastify';

export const useBookings = (filters = {}) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, userData } = useAuth();

  useEffect(() => {
    fetchBookings();
  }, [filters, user]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let bookingsData;
      
      console.log('Fetching bookings for user:', user?.uid, 'Role:', userData?.role);
      
      if (userData?.role === 'admin') {
        console.log('Fetching all bookings for admin');
        bookingsData = await getBookings(filters);
      } else if (user) {
        console.log('Fetching user bookings for customer:', user.uid);
        bookingsData = await getUserBookings(user.uid);
      } else {
        console.log('No user found, returning empty bookings');
        bookingsData = [];
      }
      
      console.log('Bookings fetched:', bookingsData.length, bookingsData);
      setBookings(bookingsData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching bookings:', err);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const createNewBooking = async (bookingData) => {
    try {
      if (!user) {
        throw new Error('User must be authenticated to create booking');
      }

      const bookingId = await createBooking({
        ...bookingData,
        userId: user.uid
      });
      
      toast.success('Booking created successfully!');
      await fetchBookings(); // Refresh bookings
      return bookingId;
    } catch (err) {
      toast.error('Failed to create booking');
      throw err;
    }
  };

  const updateStatus = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);
      toast.success('Booking status updated');
      await fetchBookings(); // Refresh bookings
    } catch (err) {
      toast.error('Failed to update booking status');
      throw err;
    }
  };

  const cancelUserBooking = async (bookingId, reason = '') => {
    try {
      await cancelBooking(bookingId, reason);
      toast.success('Booking cancelled successfully');
      await fetchBookings(); // Refresh bookings
    } catch (err) {
      toast.error('Failed to cancel booking');
      throw err;
    }
  };

  return {
    bookings,
    loading,
    error,
    fetchBookings,
    createNewBooking,
    updateStatus,
    cancelUserBooking,
    refresh: fetchBookings
  };
};

export const useRealtimeBookings = (filters = {}) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, userData } = useAuth();

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }

    const filterParams = userData?.role === 'admin' ? filters : { userId: user.uid };
    
    const unsubscribe = subscribeToBookings((newBookings) => {
      setBookings(newBookings);
      setLoading(false);
    }, filterParams);

    return unsubscribe;
  }, [user, userData, filters]);

  return { bookings, loading };
};

export const useBookingStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  });
  const [loading, setLoading] = useState(true);
  const { bookings } = useBookings();

  useEffect(() => {
    if (bookings.length >= 0) {
      const newStats = {
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        confirmed: bookings.filter(b => b.status === 'confirmed').length,
        completed: bookings.filter(b => b.status === 'completed').length,
        cancelled: bookings.filter(b => b.status === 'cancelled').length
      };
      setStats(newStats);
      setLoading(false);
    }
  }, [bookings]);

  return { stats, loading };
};