// src/services/vanService.js
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import { VAN_STATUS, VAN_TYPES } from '../utils/constants';

const VANS_COLLECTION = 'vans';

// Get all vans
export const getVans = async (filters = {}) => {
  try {
    let q = collection(db, VANS_COLLECTION);
    
    // Apply filters
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    
    if (filters.type) {
      q = query(q, where('type', '==', filters.type));
    }
    
    // Always order by creation date
    q = query(q, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    const vans = [];
    
    querySnapshot.forEach((doc) => {
      vans.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return vans;
  } catch (error) {
    console.error('Error fetching vans:', error);
    throw new Error('Failed to fetch vans');
  }
};

// Get a single van by ID
export const getVanById = async (vanId) => {
  try {
    const vanDoc = await getDoc(doc(db, VANS_COLLECTION, vanId));
    
    if (vanDoc.exists()) {
      return {
        id: vanDoc.id,
        ...vanDoc.data()
      };
    } else {
      throw new Error('Van not found');
    }
  } catch (error) {
    console.error('Error fetching van:', error);
    throw new Error('Failed to fetch van details');
  }
};

// Create a new van
export const createVan = async (vanData) => {
  try {
    const vanToCreate = {
      ...vanData,
      status: vanData.status || VAN_STATUS.ACTIVE,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(collection(db, VANS_COLLECTION), vanToCreate);
    
    return {
      id: docRef.id,
      ...vanToCreate
    };
  } catch (error) {
    console.error('Error creating van:', error);
    throw new Error('Failed to create van');
  }
};

// Update a van
export const updateVan = async (vanId, vanData) => {
  try {
    const vanRef = doc(db, VANS_COLLECTION, vanId);
    
    const updateData = {
      ...vanData,
      updatedAt: serverTimestamp()
    };
    
    await updateDoc(vanRef, updateData);
    
    return {
      id: vanId,
      ...updateData
    };
  } catch (error) {
    console.error('Error updating van:', error);
    throw new Error('Failed to update van');
  }
};

// Delete a van
export const deleteVan = async (vanId) => {
  try {
    await deleteDoc(doc(db, VANS_COLLECTION, vanId));
    return true;
  } catch (error) {
    console.error('Error deleting van:', error);
    throw new Error('Failed to delete van');
  }
};

// Get vans by location (within radius)
export const getVansByLocation = async (latitude, longitude, radius = 20) => {
  try {
    // This is a simplified version. In a real implementation, you might want to use
    // geospatial queries or calculate distances in the application
    const vans = await getVans({ status: VAN_STATUS.ACTIVE });
    
    // Filter vans by distance (simplified calculation)
    const vansInRange = vans.filter(van => {
      if (!van.location || !van.location.latitude || !van.location.longitude) {
        return false;
      }
      
      const distance = calculateDistance(
        latitude,
        longitude,
        van.location.latitude,
        van.location.longitude
      );
      
      return distance <= (van.serviceRadius || radius);
    });
    
    return vansInRange;
  } catch (error) {
    console.error('Error fetching vans by location:', error);
    throw new Error('Failed to fetch vans by location');
  }
};

// Calculate distance between two points (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return distance;
};

// Get van statistics
export const getVanStats = async () => {
  try {
    const vans = await getVans();
    
    const stats = {
      total: vans.length,
      active: vans.filter(van => van.status === VAN_STATUS.ACTIVE).length,
      inactive: vans.filter(van => van.status === VAN_STATUS.INACTIVE).length,
      maintenance: vans.filter(van => van.status === VAN_STATUS.MAINTENANCE).length,
      offline: vans.filter(van => van.status === VAN_STATUS.OFFLINE).length
    };
    
    return stats;
  } catch (error) {
    console.error('Error fetching van stats:', error);
    throw new Error('Failed to fetch van statistics');
  }
};

// Validate van data
export const validateVanData = (data) => {
  const errors = {};
  
  if (!data.name?.trim()) {
    errors.name = 'Van name is required';
  }
  
  if (!data.licensePlate?.trim()) {
    errors.licensePlate = 'License plate is required';
  }
  
  if (!data.type) {
    errors.type = 'Van type is required';
  }
  
  if (!data.status) {
    errors.status = 'Van status is required';
  }
  
  if (!data.serviceRadius || data.serviceRadius <= 0) {
    errors.serviceRadius = 'Service radius must be greater than 0';
  }
  
  if (!data.location?.address?.trim()) {
    errors.address = 'Service location address is required';
  }
  
  if (!data.location?.latitude || !data.location?.longitude) {
    errors.coordinates = 'Service location coordinates are required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
