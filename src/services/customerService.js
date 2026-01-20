// src/services/customerService.js
import { getAuth } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

// Get current user ID
const getCurrentUserId = () => {
  const auth = getAuth();
  return auth.currentUser?.uid;
};

// Save customer details to localStorage and Firestore
export const saveCustomerDetails = async (customerData) => {
  try {
    // Save to localStorage for immediate access
    localStorage.setItem('customerDetails', JSON.stringify(customerData));
    
    // Save to Firestore if user is logged in
    const userId = getCurrentUserId();
    if (userId) {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        customerDetails: customerData,
        updatedAt: new Date()
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error saving customer details:', error);
    return false;
  }
};

// Get customer details from localStorage and Firestore
export const getCustomerDetails = async () => {
  try {
    // First try to get from localStorage
    const localData = localStorage.getItem('customerDetails');
    let customerData = localData ? JSON.parse(localData) : null;
    
    // If user is logged in, try to get from Firestore and merge
    const userId = getCurrentUserId();
    if (userId) {
      try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const firestoreData = userDoc.data().customerDetails;
          if (firestoreData) {
            // Merge data, preferring Firestore data but keeping local data if Firestore is missing fields
            customerData = {
              ...customerData,
              ...firestoreData
            };
            // Update localStorage with merged data
            localStorage.setItem('customerDetails', JSON.stringify(customerData));
          }
        }
      } catch (error) {
        console.error('Error fetching from Firestore:', error);
      }
    }
    
    return customerData;
  } catch (error) {
    console.error('Error getting customer details:', error);
    return null;
  }
};

// Save address to address history
export const saveAddress = async (address) => {
  try {
    // Get existing addresses
    const existingAddresses = JSON.parse(localStorage.getItem('addressHistory') || '[]');
    
    // Add new address if it's not already in the list
    if (!existingAddresses.includes(address)) {
      existingAddresses.unshift(address); // Add to beginning
      
      // Keep only last 5 addresses
      const updatedAddresses = existingAddresses.slice(0, 5);
      
      // Save to localStorage
      localStorage.setItem('addressHistory', JSON.stringify(updatedAddresses));
      
      // Save to Firestore if user is logged in
      const userId = getCurrentUserId();
      if (userId) {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
          addressHistory: updatedAddresses,
          updatedAt: new Date()
        });
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error saving address:', error);
    return false;
  }
};

// Get address history
export const getAddressHistory = async () => {
  try {
    // First try to get from localStorage
    const localAddresses = JSON.parse(localStorage.getItem('addressHistory') || '[]');
    
    // If user is logged in, try to get from Firestore
    const userId = getCurrentUserId();
    if (userId) {
      try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const firestoreAddresses = userDoc.data().addressHistory || [];
          if (firestoreAddresses.length > 0) {
            // Merge and deduplicate addresses
            const allAddresses = [...new Set([...firestoreAddresses, ...localAddresses])];
            const mergedAddresses = allAddresses.slice(0, 5); // Keep only last 5
            
            // Update localStorage
            localStorage.setItem('addressHistory', JSON.stringify(mergedAddresses));
            return mergedAddresses;
          }
        }
      } catch (error) {
        console.error('Error fetching addresses from Firestore:', error);
      }
    }
    
    return localAddresses;
  } catch (error) {
    console.error('Error getting address history:', error);
    return [];
  }
};

// Clear customer data (for logout)
export const clearCustomerData = () => {
  localStorage.removeItem('customerDetails');
  localStorage.removeItem('addressHistory');
};

