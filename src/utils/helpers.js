// src/utils/helpers.js
import { BOOKING_STATUS, PAYMENT_STATUS, CURRENCY } from './constants';

/**
 * Format currency with symbol
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency symbol (default: €)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = CURRENCY) => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return `${currency}0.00`;
  }
  return `${currency}${Number(amount).toFixed(2)}`;
};

/**
 * Format date from Firestore timestamp or Date object
 * @param {any} date - Date object, Firestore timestamp, or date string
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  let dateObj;
  
  // Handle Firestore timestamp
  if (date.toDate && typeof date.toDate === 'function') {
    dateObj = date.toDate();
  } 
  // Handle regular Date object or string
  else {
    dateObj = new Date(date);
  }
  
  // Check if date is valid
  if (isNaN(dateObj.getTime())) {
    return 'Invalid Date';
  }
  
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Format time string
 * @param {string} time - Time string (e.g., "14:30")
 * @returns {string} Formatted time
 */
export const formatTime = (time) => {
  if (!time) return '';
  return time;
};

/**
 * Format date and time together
 * @param {any} date - Date object or Firestore timestamp
 * @param {string} time - Time string
 * @returns {string} Combined date and time string
 */
export const formatDateTime = (date, time) => {
  const formattedDate = formatDate(date);
  const formattedTime = formatTime(time);
  
  if (!formattedDate && !formattedTime) return '';
  if (!formattedDate) return formattedTime;
  if (!formattedTime) return formattedDate;
  
  return `${formattedDate} at ${formattedTime}`;
};

/**
 * Get status color classes for booking status
 * @param {string} status - Booking status
 * @returns {string} Tailwind CSS classes for status styling
 */
export const getStatusColor = (status) => {
  const colors = {
    [BOOKING_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800',
    [BOOKING_STATUS.CONFIRMED]: 'bg-blue-100 text-blue-800',
    [BOOKING_STATUS.IN_PROGRESS]: 'bg-purple-100 text-purple-800',
    [BOOKING_STATUS.COMPLETED]: 'bg-green-100 text-green-800',
    [BOOKING_STATUS.CANCELLED]: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Get payment status color classes
 * @param {string} status - Payment status
 * @returns {string} Tailwind CSS classes for payment status styling
 */
export const getPaymentStatusColor = (status) => {
  const colors = {
    [PAYMENT_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800',
    [PAYMENT_STATUS.PAID]: 'bg-green-100 text-green-800',
    [PAYMENT_STATUS.FAILED]: 'bg-red-100 text-red-800',
    [PAYMENT_STATUS.REFUNDED]: 'bg-gray-100 text-gray-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Calculate total duration of multiple services
 * @param {Array} services - Array of service objects
 * @returns {number} Total duration in minutes
 */
export const calculateServiceDuration = (services) => {
  if (!Array.isArray(services)) return 0;
  return services.reduce((total, service) => {
    return total + (service.duration || 0);
  }, 0);
};

/**
 * Calculate total price of services and packages
 * @param {Array} services - Array of service objects
 * @param {Array} packages - Array of package objects
 * @returns {number} Total price
 */
export const calculateTotalPrice = (services = [], packages = []) => {
  const servicesTotal = Array.isArray(services) 
    ? services.reduce((total, service) => total + (service.price || 0), 0)
    : 0;
    
  const packagesTotal = Array.isArray(packages)
    ? packages.reduce((total, pkg) => total + (pkg.price || 0), 0)
    : 0;
    
  return servicesTotal + packagesTotal;
};

/**
 * Generate unique booking reference number
 * @returns {string} Booking reference (e.g., "BCS-123456-ABC")
 */
export const generateBookingReference = () => {
  const prefix = 'BCS'; // Bright Car Spa
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Validate email format
 * @param {string} email - Email address to validate
 * @returns {boolean} True if email is valid
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Validate phone number format
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if phone is valid
 */
export const isValidPhone = (phone) => {
  if (!phone || typeof phone !== 'string') return false;
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text with ellipsis
 */
export const truncateText = (text, maxLength) => {
  if (!text || typeof text !== 'string') return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Get initials from name
 * @param {string} name - Full name
 * @returns {string} Initials (max 2 characters)
 */
export const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '';
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Sort array by date field
 * @param {Array} items - Array to sort
 * @param {string} dateField - Field name containing date
 * @param {boolean} ascending - Sort order (default: false)
 * @returns {Array} Sorted array
 */
export const sortByDate = (items, dateField = 'createdAt', ascending = false) => {
  if (!Array.isArray(items)) return [];
  
  return [...items].sort((a, b) => {
    let dateA, dateB;
    
    // Handle Firestore timestamps
    if (a[dateField]?.toDate) {
      dateA = a[dateField].toDate();
    } else {
      dateA = new Date(a[dateField]);
    }
    
    if (b[dateField]?.toDate) {
      dateB = b[dateField].toDate();
    } else {
      dateB = new Date(b[dateField]);
    }
    
    return ascending ? dateA - dateB : dateB - dateA;
  });
};

/**
 * Group items by date
 * @param {Array} items - Array to group
 * @param {string} dateField - Field name containing date
 * @returns {Object} Grouped items by date string
 */
export const groupByDate = (items, dateField = 'createdAt') => {
  if (!Array.isArray(items)) return {};
  
  const groups = {};
  
  items.forEach(item => {
    let date;
    
    // Handle Firestore timestamps
    if (item[dateField]?.toDate) {
      date = item[dateField].toDate();
    } else {
      date = new Date(item[dateField]);
    }
    
    const dateKey = date.toDateString();
    
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(item);
  });
  
  return groups;
};

/**
 * Filter items by date range
 * @param {Array} items - Array to filter
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @param {string} dateField - Field name containing date
 * @returns {Array} Filtered items
 */
export const filterByDateRange = (items, startDate, endDate, dateField = 'createdAt') => {
  if (!Array.isArray(items)) return [];
  
  return items.filter(item => {
    let itemDate;
    
    // Handle Firestore timestamps
    if (item[dateField]?.toDate) {
      itemDate = item[dateField].toDate();
    } else {
      itemDate = new Date(item[dateField]);
    }
    
    return itemDate >= startDate && itemDate <= endDate;
  });
};

/**
 * Convert 24-hour time to 12-hour format
 * @param {string} time24 - Time in 24-hour format (e.g., "14:30")
 * @returns {string} Time in 12-hour format (e.g., "2:30 PM")
 */
export const convertTo12Hour = (time24) => {
  if (!time24) return '';
  
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  
  return `${hour12}:${minutes} ${ampm}`;
};

/**
 * Convert 12-hour time to 24-hour format
 * @param {string} time12 - Time in 12-hour format (e.g., "2:30 PM")
 * @returns {string} Time in 24-hour format (e.g., "14:30")
 */
export const convertTo24Hour = (time12) => {
  if (!time12) return '';
  
  const [time, ampm] = time12.split(' ');
  const [hours, minutes] = time.split(':');
  let hour = parseInt(hours, 10);
  
  if (ampm === 'PM' && hour !== 12) {
    hour += 12;
  } else if (ampm === 'AM' && hour === 12) {
    hour = 0;
  }
  
  return `${hour.toString().padStart(2, '0')}:${minutes}`;
};

/**
 * Calculate age from birth date
 * @param {Date|string} birthDate - Birth date
 * @returns {number} Age in years
 */
export const calculateAge = (birthDate) => {
  if (!birthDate) return 0;
  
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * Check if date is today
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is today
 */
export const isToday = (date) => {
  if (!date) return false;
  
  const today = new Date();
  const checkDate = new Date(date);
  
  return checkDate.toDateString() === today.toDateString();
};

/**
 * Check if date is in the future
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is in the future
 */
export const isFutureDate = (date) => {
  if (!date) return false;
  
  const now = new Date();
  const checkDate = new Date(date);
  
  return checkDate > now;
};

/**
 * Get relative time string (e.g., "2 hours ago")
 * @param {Date|string} date - Date to compare
 * @returns {string} Relative time string
 */
export const getRelativeTime = (date) => {
  if (!date) return '';
  
  const now = new Date();
  const then = new Date(date);
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  
  return formatDate(date);
};

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export const capitalize = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Convert camelCase to readable text
 * @param {string} str - CamelCase string
 * @returns {string} Readable text
 */
export const camelCaseToText = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
};

/**
 * Generate random color for avatars
 * @param {string} seed - Seed string for consistent colors
 * @returns {string} CSS color class
 */
export const getRandomColor = (seed = '') => {
  const colors = [
    'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
    'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500'
  ];
  
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
};

/**
 * Deep clone object (simple implementation)
 * @param {any} obj - Object to clone
 * @returns {any} Cloned object
 */
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (typeof obj === 'object') {
    const cloned = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }
};

/**
 * Check if object is empty
 * @param {Object} obj - Object to check
 * @returns {boolean} True if object is empty
 */
export const isEmpty = (obj) => {
  if (!obj) return true;
  if (Array.isArray(obj)) return obj.length === 0;
  if (typeof obj === 'object') return Object.keys(obj).length === 0;
  if (typeof obj === 'string') return obj.trim().length === 0;
  return false;
};