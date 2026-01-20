// src/services/adminService.js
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
  getDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { uploadServiceImage, deleteServiceImage, uploadPackageImage, deletePackageImage } from './imageService';


export const createService = async (serviceData, imageFile = null) => {
  console.log('createService called with:', { serviceData, imageFile });
  
  try {
    // First create the service document
    const docRef = await addDoc(collection(db, 'services'), {
      ...serviceData,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      imageUrl: null, // Will be updated if image is provided
      imageFilename: null
    });
    
    console.log('Service document created with ID:', docRef.id);
    
    // If image is provided, upload it and update the document
    if (imageFile) {
      console.log('Image file provided, uploading...');
      try {
        const imageData = await uploadServiceImage(imageFile, docRef.id);
        console.log('Image uploaded successfully:', imageData);
        
        await updateDoc(docRef, {
          imageUrl: imageData.url,
          imageFilename: imageData.filename,
          imageSize: imageData.size,
          imageType: imageData.type,
          updatedAt: new Date()
        });
        
        console.log('Service document updated with image data');
      } catch (imageError) {
        console.error('Error uploading image:', imageError);
        // Service is created but without image
        throw new Error(`Service created but image upload failed: ${imageError.message}`);
      }
    } else {
      console.log('No image file provided');
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error in createService:', error);
    throw error;
  }
};
export const updateService = async (serviceId, serviceData, imageFile = null, removeImage = false) => {
  try {
    const serviceRef = doc(db, 'services', serviceId);
    
    // Get current service data to handle image changes
    const currentDoc = await getDoc(serviceRef);
    const currentData = currentDoc.data();
    
    let updateData = {
      ...serviceData,
      updatedAt: new Date()
    };
    
    // Handle image removal
    if (removeImage && currentData.imageFilename) {
      try {
        await deleteServiceImage(currentData.imageFilename);
      } catch (error) {
        console.error('Error deleting old image:', error);
      }
      updateData.imageUrl = null;
      updateData.imageFilename = null;
      updateData.imageSize = null;
      updateData.imageType = null;
    }
    
    // Handle new image upload
    if (imageFile) {
      // Delete old image if it exists
      if (currentData.imageFilename && !removeImage) {
        try {
          await deleteServiceImage(currentData.imageFilename);
        } catch (error) {
          console.error('Error deleting old image:', error);
        }
      }
      
      try {
        const imageData = await uploadServiceImage(imageFile, serviceId);
        updateData.imageUrl = imageData.url;
        updateData.imageFilename = imageData.filename;
        updateData.imageSize = imageData.size;
        updateData.imageType = imageData.type;
      } catch (imageError) {
        throw new Error(`Service update failed: ${imageError.message}`);
      }
    }
    
    await updateDoc(serviceRef, updateData);
  } catch (error) {
    throw error;
  }
};
export const deleteService = async (serviceId) => {
  try {
    const serviceRef = doc(db, 'services', serviceId);
    
    // Get service data to delete image
    const serviceDoc = await getDoc(serviceRef);
    const serviceData = serviceDoc.data();
    
    // Delete image if it exists
    if (serviceData.imageFilename) {
      try {
        await deleteServiceImage(serviceData.imageFilename);
      } catch (error) {
        console.error('Error deleting service image:', error);
      }
    }
    
    // Soft delete the service
    await updateDoc(serviceRef, {
      isActive: false,
      updatedAt: new Date()
    });
  } catch (error) {
    throw error;
  }
};
export const getServices = async (includeInactive = false) => {
  try {
    let q = collection(db, 'services');
    
    if (!includeInactive) {
      q = query(q, where('isActive', '==', true));
    }
    
    q = query(q, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    throw error;
  }
};
// Replace your createPackage function in adminService.js

export const createPackage = async (packageData, imageFile = null) => {
  console.log('createPackage called with:', { packageData, imageFile });
  
  try {
    // First create the package document
    const docRef = await addDoc(collection(db, 'packages'), {
      ...packageData,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      imageUrl: null, // Will be updated if image is provided
      imageFilename: null
    });
    
    console.log('Package document created with ID:', docRef.id);
    
    // If image is provided, upload it and update the document
    if (imageFile) {
      console.log('Image file provided, uploading...');
      try {
        // You'll need to create uploadPackageImage function or use uploadServiceImage
        const imageData = await uploadPackageImage(imageFile, docRef.id);
        console.log('Image uploaded successfully:', imageData);
        
        await updateDoc(docRef, {
          imageUrl: imageData.url,
          imageFilename: imageData.filename,
          imageSize: imageData.size,
          imageType: imageData.type,
          updatedAt: new Date()
        });
        
        console.log('Package document updated with image data');
      } catch (imageError) {
        console.error('Error uploading image:', imageError);
        // Package is created but without image
        throw new Error(`Package created but image upload failed: ${imageError.message}`);
      }
    } else {
      console.log('No image file provided');
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error in createPackage:', error);
    throw error;
  }
};

// Replace your getPackages function in adminService.js with this:

export const getPackages = async (includeInactive = false) => {
  try {
    const packagesRef = collection(db, 'packages');
    let q;
    
    if (includeInactive) {
      // Get all packages, just order by createdAt
      q = query(packagesRef, orderBy('createdAt', 'desc'));
    } else {
      // Get active packages only - filter without ordering first
      q = query(packagesRef, where('isActive', '==', true));
    }
    
    const querySnapshot = await getDocs(q);
    let packages = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    // If we didn't order in the query, sort in memory
    if (!includeInactive) {
      packages = packages.sort((a, b) => {
        // Handle both Firestore Timestamp and regular Date objects
        const getDateValue = (dateField) => {
          if (!dateField) return 0;
          if (dateField.toDate) return dateField.toDate().getTime(); // Firestore Timestamp
          if (dateField instanceof Date) return dateField.getTime(); // Regular Date
          return new Date(dateField).getTime(); // String date
        };
        
        const dateA = getDateValue(a.createdAt);
        const dateB = getDateValue(b.createdAt);
        return dateB - dateA; // Descending order (newest first)
      });
    }
    
    console.log('Packages fetched successfully:', packages.length);
    return packages;
    
  } catch (error) {
    console.error('Error fetching packages:', error);
    
    // Return empty array instead of throwing to prevent UI break
    // The usePackages hook will handle the error state
    return [];
  }
};

// Replace your updatePackage function in adminService.js

export const updatePackage = async (packageId, packageData, imageFile = null, removeImage = false) => {
  try {
    const packageRef = doc(db, 'packages', packageId);
    
    // Get current package data to handle image changes
    const currentDoc = await getDoc(packageRef);
    const currentData = currentDoc.data();
    
    let updateData = {
      ...packageData,
      updatedAt: new Date()
    };
    
    // Handle image removal
    if (removeImage && currentData.imageFilename) {
      try {
        await deletePackageImage(currentData.imageFilename);
      } catch (error) {
        console.error('Error deleting old image:', error);
      }
      updateData.imageUrl = null;
      updateData.imageFilename = null;
      updateData.imageSize = null;
      updateData.imageType = null;
    }
    
    // Handle new image upload
    if (imageFile) {
      // Delete old image if it exists
      if (currentData.imageFilename && !removeImage) {
        try {
          await deletePackageImage(currentData.imageFilename);
        } catch (error) {
          console.error('Error deleting old image:', error);
        }
      }
      
      try {
        const imageData = await uploadPackageImage(imageFile, packageId);
        updateData.imageUrl = imageData.url;
        updateData.imageFilename = imageData.filename;
        updateData.imageSize = imageData.size;
        updateData.imageType = imageData.type;
      } catch (imageError) {
        throw new Error(`Package update failed: ${imageError.message}`);
      }
    }
    
    await updateDoc(packageRef, updateData);
  } catch (error) {
    console.error('Error updating package:', error);
    throw error;
  }
};

export const deletePackage = async (packageId) => {
  try {
    const packageRef = doc(db, 'packages', packageId);
    
    // Get current package data to delete associated image
    const currentDoc = await getDoc(packageRef);
    const currentData = currentDoc.data();
    
    // Delete associated image if it exists
    if (currentData.imageFilename) {
      try {
        await deletePackageImage(currentData.imageFilename);
      } catch (error) {
        console.error('Error deleting package image:', error);
      }
    }
    
    // Delete the package document
    await deleteDoc(packageRef);
  } catch (error) {
    console.error('Error deleting package:', error);
    throw error;
  }
};

// Users Management
export const getUsers = async (role = null) => {
  try {
    let q = collection(db, 'users');
    
    if (role) {
      q = query(q, where('role', '==', role));
    }
    
    q = query(q, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    throw error;
  }
};

export const updateUserRole = async (userId, role) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      role,
      updatedAt: new Date()
    });
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

// Dashboard Analytics
export const getDashboardStats = async () => {
  try {
    // Get all collections data
    const [bookingsSnapshot, usersSnapshot, servicesSnapshot, packagesSnapshot] = await Promise.all([
      getDocs(collection(db, 'bookings')),
      getDocs(collection(db, 'users')),
      getDocs(query(collection(db, 'services'), where('isActive', '==', true))),
      getDocs(query(collection(db, 'packages'), where('isActive', '==', true)))
    ]);
    
    const bookings = bookingsSnapshot.docs.map(doc => doc.data());
    const users = usersSnapshot.docs.map(doc => doc.data());
    
    // Calculate date ranges
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Calculate stats
    const stats = {
      totalBookings: bookings.length,
      pendingBookings: bookings.filter(b => b.status === 'pending').length,
      completedBookings: bookings.filter(b => b.status === 'completed').length,
      cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
      
      totalUsers: users.length,
      newUsersThisWeek: users.filter(u => {
        const createdDate = u.createdAt?.toDate();
        return createdDate >= startOfWeek;
      }).length,
      
      totalRevenue: bookings
        .filter(b => b.paymentStatus === 'paid')
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      
      todayRevenue: bookings
        .filter(b => {
          const bookingDate = b.scheduledDate?.toDate();
          return bookingDate >= startOfToday && b.paymentStatus === 'paid';
        })
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      
      weeklyRevenue: bookings
        .filter(b => {
          const bookingDate = b.scheduledDate?.toDate();
          return bookingDate >= startOfWeek && b.paymentStatus === 'paid';
        })
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      
      monthlyRevenue: bookings
        .filter(b => {
          const bookingDate = b.scheduledDate?.toDate();
          return bookingDate >= startOfMonth && b.paymentStatus === 'paid';
        })
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      
      activeServices: servicesSnapshot.docs.length,
      activePackages: packagesSnapshot.docs.length,
      
      averageBookingValue: bookings.length > 0 
        ? bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0) / bookings.length 
        : 0,
      
      customerSatisfaction: 4.8, // This would come from reviews/ratings
      
      topServices: calculateTopServices(bookings),
      recentBookings: getRecentBookings(bookings, 5)
    };
    
    return stats;
  } catch (error) {
    throw error;
  }
};

// Helper functions
const calculateTopServices = (bookings) => {
  const serviceCount = {};
  
  bookings.forEach(booking => {
    if (booking.services) {
      booking.services.forEach(serviceId => {
        serviceCount[serviceId] = (serviceCount[serviceId] || 0) + 1;
      });
    }
  });
  
  return Object.entries(serviceCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([serviceId, count]) => ({ serviceId, count }));
};

const getRecentBookings = (bookings, limit) => {
  return bookings
    .sort((a, b) => (b.createdAt?.toDate() || 0) - (a.createdAt?.toDate() || 0))
    .slice(0, limit);
};

// Bulk operations
export const bulkUpdateBookingStatus = async (bookingIds, status) => {
  try {
    const promises = bookingIds.map(id => 
      updateDoc(doc(db, 'bookings', id), {
        status,
        updatedAt: new Date()
      })
    );
    await Promise.all(promises);
  } catch (error) {
    throw error;
  }
};

export const exportBookingsData = async (filters = {}) => {
  try {
    let q = collection(db, 'bookings');
    
    if (filters.startDate && filters.endDate) {
      q = query(
        q,
        where('createdAt', '>=', filters.startDate),
        where('createdAt', '<=', filters.endDate)
      );
    }
    
    q = query(q, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    throw error;
  }
};
