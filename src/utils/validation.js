// src/utils/validation.js
import { isValidEmail, isValidPhone } from './helpers';

export const validateBookingForm = (data) => {
  const errors = {};
  
  // Required fields validation
  if (!data.customerInfo?.name?.trim()) {
    errors.name = 'Name is required';
  }
  
  if (!data.customerInfo?.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(data.customerInfo.email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  if (!data.customerInfo?.phone?.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!isValidPhone(data.customerInfo.phone)) {
    errors.phone = 'Please enter a valid phone number';
  }
  
  if (!data.location?.address?.trim()) {
    errors.address = 'Address is required';
  }
  
  if (!data.scheduledDate) {
    errors.date = 'Date is required';
  } else {
    const selectedDate = new Date(data.scheduledDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      errors.date = 'Date cannot be in the past';
    }
  }
  
  if (!data.scheduledTime) {
    errors.time = 'Time is required';
  }
  
  if (!data.services?.length && !data.packageId) {
    errors.services = 'Please select at least one service or package';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
export const validateServiceForm = (data) => {
  const errors = {};

  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Service name is required';
  } else if (data.name.trim().length < 3) {
    errors.name = 'Service name must be at least 3 characters';
  } else if (data.name.trim().length > 100) {
    errors.name = 'Service name must be less than 100 characters';
  }

  // Description validation
  if (!data.description || data.description.trim().length === 0) {
    errors.description = 'Description is required';
  } else if (data.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters';
  } else if (data.description.trim().length > 500) {
    errors.description = 'Description must be less than 500 characters';
  }

  // Price validation
  if (!data.price && data.price !== 0) {
    errors.price = 'Price is required';
  } else if (isNaN(data.price) || data.price < 0) {
    errors.price = 'Price must be a valid positive number';
  } else if (data.price > 10000) {
    errors.price = 'Price seems too high (max €10,000)';
  }

  // Duration validation
  if (!data.duration && data.duration !== 0) {
    errors.duration = 'Duration is required';
  } else if (isNaN(data.duration) || data.duration <= 0) {
    errors.duration = 'Duration must be a positive number';
  } else if (data.duration > 1440) { // 24 hours in minutes
    errors.duration = 'Duration cannot exceed 24 hours (1440 minutes)';
  }

  // Category validation
  if (!data.category || data.category.trim().length === 0) {
    errors.category = 'Category is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateImageFile = (file) => {
  const errors = {};

  if (!file) {
    return { isValid: true, errors }; // Image is optional
  }

  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    errors.image = 'Only JPEG, PNG, and WebP images are allowed';
  }

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    errors.image = 'File size must be less than 5MB';
  }

  // Check image dimensions (optional)
  return new Promise((resolve) => {
    if (Object.keys(errors).length > 0) {
      resolve({ isValid: false, errors });
      return;
    }

    const img = new Image();
    img.onload = () => {
      // Optional: Add dimension validation
      if (img.width < 200 || img.height < 200) {
        errors.image = 'Image must be at least 200x200 pixels';
      }
      if (img.width > 2000 || img.height > 2000) {
        errors.image = 'Image must be smaller than 2000x2000 pixels';
      }

      resolve({
        isValid: Object.keys(errors).length === 0,
        errors,
        dimensions: { width: img.width, height: img.height }
      });
    };

    img.onerror = () => {
      errors.image = 'Invalid image file';
      resolve({ isValid: false, errors });
    };

    img.src = URL.createObjectURL(file);
  });
};


export const validateUserForm = (data) => {
  const errors = {};
  
  if (!data.name?.trim()) {
    errors.name = 'Name is required';
  }
  
  if (!data.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  if (data.phone && !isValidPhone(data.phone)) {
    errors.phone = 'Please enter a valid phone number';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// src/utils/validation.js - Add these functions to your existing validation file

export const validatePackageForm = (packageData) => {
  const errors = {};

  // Name validation
  if (!packageData.name || packageData.name.trim().length === 0) {
    errors.name = 'Package name is required';
  } else if (packageData.name.trim().length < 3) {
    errors.name = 'Package name must be at least 3 characters long';
  } else if (packageData.name.trim().length > 100) {
    errors.name = 'Package name must be less than 100 characters';
  }

  // Description validation
  if (!packageData.description || packageData.description.trim().length === 0) {
    errors.description = 'Package description is required';
  } else if (packageData.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters long';
  } else if (packageData.description.trim().length > 500) {
    errors.description = 'Description must be less than 500 characters';
  }

  // Services validation
  if (!packageData.serviceIds || packageData.serviceIds.length === 0) {
    errors.serviceIds = 'At least one service must be selected';
  } else if (packageData.serviceIds.length > 10) {
    errors.serviceIds = 'Maximum 10 services can be selected';
  }

  // Pricing validation
  if (!packageData.discountedPrice || packageData.discountedPrice <= 0) {
    errors.discountedPrice = 'Discounted price must be greater than 0';
  } else if (packageData.originalPrice > 0 && packageData.discountedPrice >= packageData.originalPrice) {
    errors.discountedPrice = 'Discounted price must be less than original price';
  } else if (packageData.discountedPrice > 10000) {
    errors.discountedPrice = 'Price cannot exceed €10,000';
  }

  // Validity days validation (optional field)
  if (packageData.validityDays !== null && packageData.validityDays !== undefined && packageData.validityDays !== '') {
    if (packageData.validityDays <= 0) {
      errors.validityDays = 'Validity days must be greater than 0';
    } else if (packageData.validityDays > 365) {
      errors.validityDays = 'Validity cannot exceed 365 days';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};