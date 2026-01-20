// src/services/imageService.js
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

export const uploadServiceImage = async (file, serviceId) => {
  console.log('uploadServiceImage called with:', { file, serviceId });
  
  try {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPEG, PNG, and WebP images are allowed');
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('File size must be less than 5MB');
    }

    // Create unique filename with safe handling
    const timestamp = Date.now();
    const originalName = file.name || 'image';
    const extension = file.type ? file.type.split('/')[1] : 'jpg';
    
    console.log('File details:', { originalName, extension, type: file.type, size: file.size });
    
    // Safely clean the filename
    let safeName;
    try {
      safeName = originalName.replace(/[^a-zA-Z0-9.]/g, '_');
    } catch (error) {
      console.warn('Error cleaning filename:', error);
      safeName = 'image';
    }
    
    // Remove extension from safeName if it exists, we'll add it properly
    const nameWithoutExtension = safeName.replace(/\.[^/.]+$/, '');
    const filename = `${serviceId || 'temp'}_${timestamp}_${nameWithoutExtension}.${extension}`;
    
    console.log('Generated filename:', filename);
    
    // Create storage reference
    const imageRef = ref(storage, `services/${filename}`);
    console.log('Storage reference created:', imageRef.fullPath);
    
    // Upload file
    console.log('Starting upload...');
    const snapshot = await uploadBytes(imageRef, file);
    console.log('Upload completed:', snapshot);
    
    // Get download URL
    console.log('Getting download URL...');
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log('Download URL obtained:', downloadURL);
    
    const result = {
      url: downloadURL,
      filename: filename,
      size: file.size,
      type: file.type
    };
    
    console.log('Upload result:', result);
    return result;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};
// Package Image Upload Functions
export const uploadPackageImage = async (file, packageId) => {
  try {
    console.log('Starting package image upload for packageId:', packageId);
    
    if (!file) {
      throw new Error('No file provided for package image upload');
    }

    // Generate unique filename
    const timestamp = new Date().getTime();
    const fileExtension = file.name.split('.').pop();
    const filename = `package_${packageId}_${timestamp}.${fileExtension}`;
    
    console.log('Generated filename:', filename);

    // Create storage reference
    const imageRef = ref(storage, `packages/${filename}`);
    
    // Upload file
    console.log('Uploading package image to Firebase Storage...');
    const snapshot = await uploadBytes(imageRef, file);
    console.log('Package image uploaded successfully');
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log('Package image download URL obtained:', downloadURL);

    return {
      url: downloadURL,
      filename: filename,
      size: file.size,
      type: file.type,
      path: `packages/${filename}`
    };
  } catch (error) {
    console.error('Error uploading package image:', error);
    throw new Error(`Failed to upload package image: ${error.message}`);
  }
};

export const deletePackageImage = async (filename) => {
  try {
    console.log('Deleting package image:', filename);
    
    if (!filename) {
      console.log('No filename provided for package image deletion');
      return;
    }

    const imageRef = ref(storage, `packages/${filename}`);
    await deleteObject(imageRef);
    console.log('Package image deleted successfully:', filename);
  } catch (error) {
    console.error('Error deleting package image:', error);
    
    // Don't throw error if file doesn't exist
    if (error.code === 'storage/object-not-found') {
      console.log('Package image file not found, considering it deleted');
      return;
    }
    
    throw new Error(`Failed to delete package image: ${error.message}`);
  }
};
export const deleteServiceImage = async (filename) => {
  try {
    const imageRef = ref(storage, `services/${filename}`);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

export const compressImage = (file, maxWidth = 800, quality = 0.8) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob((blob) => {
        // Create a new File object with proper name
        const compressedFile = new File([blob], file.name || 'compressed_image.jpg', {
          type: file.type || 'image/jpeg',
          lastModified: Date.now()
        });
        
        console.log('Compressed file created:', compressedFile);
        resolve(compressedFile);
      }, file.type || 'image/jpeg', quality);
    };
    
    img.onerror = () => {
      console.error('Error loading image for compression');
      // Return original file if compression fails
      resolve(file);
    };
    
    img.src = URL.createObjectURL(file);
  });
};