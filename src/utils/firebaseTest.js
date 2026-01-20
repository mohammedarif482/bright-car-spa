// Test file: src/utils/firebaseTest.js
// Run this to test if Firebase Storage is properly configured

import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const testFirebaseStorage = async () => {
  try {
    console.log('Testing Firebase Storage...');
    
    // Test if storage is initialized
    if (!storage) {
      throw new Error('Firebase Storage is not initialized');
    }
    
    console.log('Storage instance:', storage);
    console.log('Storage app:', storage.app);
    console.log('Storage bucket:', storage._bucket);
    
    // Create a test file
    const testText = 'This is a test file for Firebase Storage';
    const testBlob = new Blob([testText], { type: 'text/plain' });
    const testFile = new File([testBlob], 'test.txt', { type: 'text/plain' });
    
    // Create storage reference
    const testRef = ref(storage, 'test/test-file.txt');
    console.log('Test reference created:', testRef.fullPath);
    
    // Upload test file
    const snapshot = await uploadBytes(testRef, testFile);
    console.log('Test upload successful:', snapshot);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log('Test download URL:', downloadURL);
    
    return {
      success: true,
      message: 'Firebase Storage is working correctly',
      downloadURL
    };
    
  } catch (error) {
    console.error('Firebase Storage test failed:', error);
    return {
      success: false,
      message: 'Firebase Storage test failed: ' + error.message,
      error
    };
  }
};

