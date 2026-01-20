// src/services/bookingService.js
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy,
  getDoc,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { getVansByLocation } from './vanService';
import { toast } from 'react-toastify';

// Create a new booking
export const createBooking = async (bookingData) => {
  try {
    console.log('Creating booking with data:', bookingData);
    
    // Get current user ID
    const { getCurrentUserId } = await import('./authService');
    const userId = getCurrentUserId();
    
    if (!userId) {
      throw new Error('User must be authenticated to create booking');
    }
    
    // Check for available vans in the area
    let assignedVan = null;
    if (bookingData.location?.latitude && bookingData.location?.longitude) {
      try {
        const availableVans = await getVansByLocation(
          bookingData.location.latitude, 
          bookingData.location.longitude
        );
        if (availableVans.length > 0) {
          // Assign the first available van (you could implement more sophisticated assignment logic)
          assignedVan = {
            id: availableVans[0].id,
            name: availableVans[0].name,
            licensePlate: availableVans[0].licensePlate
          };
        }
      } catch (error) {
        console.error('Error checking van availability:', error);
      }
    }

    const bookingRef = await addDoc(collection(db, 'bookings'), {
      userId: userId, // Add user ID to the booking
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      scheduledDate: Timestamp.fromDate(new Date(bookingData.scheduledDate)),
      scheduledTime: bookingData.scheduledTime,
      totalAmount: bookingData.totalAmount || 0,
      // Ensure customer info is properly structured
      customerInfo: {
        name: bookingData.customerInfo?.name || '',
        email: bookingData.customerInfo?.email || '',
        phone: bookingData.customerInfo?.phone || ''
      },
      // Ensure location is properly structured
      location: {
        address: bookingData.location?.address || '',
        latitude: bookingData.location?.latitude || null,
        longitude: bookingData.location?.longitude || null
      },
      // Assign van if available
      assignedVan: assignedVan,
      // Store service and package info with proper structure
      services: bookingData.services?.map(service => ({
        id: service.id,
        name: service.name,
        description: service.description,
        price: service.price,
        duration: service.duration,
        category: service.category
      })) || [],
      package: bookingData.package ? {
        id: bookingData.package.id,
        name: bookingData.package.name,
        description: bookingData.package.description,
        originalPrice: bookingData.package.originalPrice,
        discountedPrice: bookingData.package.discountedPrice,
        discountPercentage: bookingData.package.discountPercentage,
        validityDays: bookingData.package.validityDays,
        serviceIds: bookingData.package.serviceIds || [],
        serviceNames: bookingData.package.serviceNames || []
      } : null,
      scheduleType: bookingData.scheduleType || 'one-time',
      notes: bookingData.notes || ''
    });
    
    console.log('Booking created successfully with ID:', bookingRef.id);
    return bookingRef.id;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw new Error(`Failed to create booking: ${error.message}`);
  }
};

// Get all bookings (for admin)
export const getBookings = async (filters = {}) => {
  try {
    console.log('Fetching bookings with filters:', filters);
    
    let q = collection(db, 'bookings');
    
    // Apply filters
    if (filters.status && filters.status !== 'all') {
      q = query(q, where('status', '==', filters.status));
    }
    
    if (filters.userId) {
      q = query(q, where('userId', '==', filters.userId));
    }
    
    if (filters.dateFrom) {
      q = query(q, where('scheduledDate', '>=', Timestamp.fromDate(new Date(filters.dateFrom))));
    }
    
    if (filters.dateTo) {
      q = query(q, where('scheduledDate', '<=', Timestamp.fromDate(new Date(filters.dateTo))));
    }
    
    // Always order by creation date (newest first)
    q = query(q, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    const bookings = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      // Convert Firestore timestamps to Date objects
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
      scheduledDate: doc.data().scheduledDate?.toDate()
    }));
    
    console.log('Bookings fetched successfully:', bookings.length);
    return bookings;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw new Error(`Failed to fetch bookings: ${error.message}`);
  }
};

// Get bookings for a specific user
export const getUserBookings = async (userId) => {
  try {
    console.log('Fetching bookings for user:', userId);
    
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const bookings = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
      scheduledDate: doc.data().scheduledDate?.toDate()
    }));
    
    console.log('User bookings fetched successfully:', bookings.length);
    return bookings;
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    throw new Error(`Failed to fetch user bookings: ${error.message}`);
  }
};

// Get a single booking by ID
export const getBooking = async (bookingId) => {
  try {
    console.log('Fetching booking:', bookingId);
    
    const bookingDoc = await getDoc(doc(db, 'bookings', bookingId));
    
    if (!bookingDoc.exists()) {
      throw new Error('Booking not found');
    }
    
    const booking = {
      id: bookingDoc.id,
      ...bookingDoc.data(),
      createdAt: bookingDoc.data().createdAt?.toDate(),
      updatedAt: bookingDoc.data().updatedAt?.toDate(),
      scheduledDate: bookingDoc.data().scheduledDate?.toDate()
    };
    
    console.log('Booking fetched successfully:', booking);
    return booking;
  } catch (error) {
    console.error('Error fetching booking:', error);
    throw new Error(`Failed to fetch booking: ${error.message}`);
  }
};

// Update booking status
export const updateBookingStatus = async (bookingId, status) => {
  try {
    console.log('Updating booking status:', bookingId, status);
    
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      status,
      updatedAt: new Date()
    });
    
    console.log('Booking status updated successfully');
    return true;
  } catch (error) {
    console.error('Error updating booking status:', error);
    throw new Error(`Failed to update booking status: ${error.message}`);
  }
};

// Update booking details
export const updateBooking = async (bookingId, bookingData) => {
  try {
    console.log('Updating booking:', bookingId, bookingData);
    
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      ...bookingData,
      updatedAt: new Date(),
      scheduledDate: Timestamp.fromDate(new Date(bookingData.scheduledDate))
    });
    
    console.log('Booking updated successfully');
    return true;
  } catch (error) {
    console.error('Error updating booking:', error);
    throw new Error(`Failed to update booking: ${error.message}`);
  }
};

// Cancel booking
export const cancelBooking = async (bookingId) => {
  try {
    console.log('Cancelling booking:', bookingId);
    
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      status: 'cancelled',
      updatedAt: new Date()
    });
    
    console.log('Booking cancelled successfully');
    return true;
  } catch (error) {
    console.error('Error cancelling booking:', error);
    throw new Error(`Failed to cancel booking: ${error.message}`);
  }
};

// Delete booking (admin only)
export const deleteBooking = async (bookingId) => {
  try {
    console.log('Deleting booking:', bookingId);
    
    await deleteDoc(doc(db, 'bookings', bookingId));
    
    console.log('Booking deleted successfully');
    return true;
  } catch (error) {
    console.error('Error deleting booking:', error);
    throw new Error(`Failed to delete booking: ${error.message}`);
  }
};

// Subscribe to real-time booking updates
export const subscribeToBookings = (callback, filters = {}) => {
  try {
    console.log('Subscribing to bookings with filters:', filters);
    
    let q = collection(db, 'bookings');
    
    // Apply filters
    if (filters.status && filters.status !== 'all') {
      q = query(q, where('status', '==', filters.status));
    }
    
    if (filters.userId) {
      q = query(q, where('userId', '==', filters.userId));
    }
    
    // Always order by creation date (newest first)
    q = query(q, orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const bookings = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        scheduledDate: doc.data().scheduledDate?.toDate()
      }));
      
      console.log('Real-time bookings update:', bookings.length);
      callback(bookings);
    }, (error) => {
      console.error('Error in bookings subscription:', error);
      callback([]);
    });
    
    return unsubscribe;
  } catch (error) {
    console.error('Error setting up bookings subscription:', error);
    return () => {};
  }
};

// Get booking statistics
export const getBookingStats = async () => {
  try {
    console.log('Fetching booking statistics');
    
    const allBookings = await getBookings();
    const now = new Date();
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const stats = {
      total: allBookings.length,
      pending: allBookings.filter(b => b.status === 'pending').length,
      confirmed: allBookings.filter(b => b.status === 'confirmed').length,
      inProgress: allBookings.filter(b => b.status === 'in-progress').length,
      completed: allBookings.filter(b => b.status === 'completed').length,
      cancelled: allBookings.filter(b => b.status === 'cancelled').length,
      thisMonth: allBookings.filter(b => {
        const bookingDate = b.createdAt;
        return bookingDate >= monthAgo;
      }).length,
      totalRevenue: allBookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    };
    
    console.log('Booking statistics:', stats);
    return stats;
  } catch (error) {
    console.error('Error fetching booking statistics:', error);
    return {
      total: 0,
      pending: 0,
      confirmed: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
      thisMonth: 0,
      totalRevenue: 0
    };
  }
};