// src/utils/constants.js
export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin'
};

export const PACKAGE_FREQUENCY = {
  WEEKLY: 'weekly',
  BIWEEKLY: 'biweekly',
  MONTHLY: 'monthly',
  DAILY: 'daily'
};

export const SERVICE_CATEGORIES = {
  EXTERIOR: 'exterior',
  INTERIOR: 'interior',
  ENGINE: 'engine',
  DETAILING: 'detailing'
};

export const PACKAGE_TYPES = {
  BASIC: 'basic',
  PREMIUM: 'premium',
  STANDARD: 'standard',
  CUSTOM: 'custom'
};

export const VAN_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  MAINTENANCE: 'maintenance',
  OFFLINE: 'offline'
};

export const VAN_TYPES = {
  STANDARD: 'standard',
  PREMIUM: 'premium',
  LUXURY: 'luxury'
};

export const SERVICE_RADIUS_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 15, label: '15 km' },
  { value: 20, label: '20 km' },
  { value: 25, label: '25 km' },
  { value: 30, label: '30 km' }
];

export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00'
];

export const CURRENCY = '€';

export const FIREBASE_ERRORS = {
  'auth/user-not-found': 'User not found',
  'auth/wrong-password': 'Invalid password',
  'auth/email-already-in-use': 'Email already exists',
  'auth/weak-password': 'Password is too weak',
  'auth/invalid-email': 'Invalid email address',
  'permission-denied': 'Access denied',
  'unavailable': 'Service temporarily unavailable'
};

// src/utils/helpers.js
export const formatCurrency = (amount, currency = CURRENCY) => {
  return `${currency}${amount.toFixed(2)}`;
};

export const formatDate = (date) => {
  if (!date) return '';
  const dateObj = date.toDate ? date.toDate() : new Date(date);
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatTime = (time) => {
  if (!time) return '';
  return time;
};

export const formatDateTime = (date, time) => {
  const formattedDate = formatDate(date);
  const formattedTime = formatTime(time);
  return `${formattedDate} at ${formattedTime}`;
};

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

export const getPaymentStatusColor = (status) => {
  const colors = {
    [PAYMENT_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800',
    [PAYMENT_STATUS.PAID]: 'bg-green-100 text-green-800',
    [PAYMENT_STATUS.FAILED]: 'bg-red-100 text-red-800',
    [PAYMENT_STATUS.REFUNDED]: 'bg-gray-100 text-gray-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export const calculateServiceDuration = (services) => {
  return services.reduce((total, service) => total + (service.duration || 0), 0);
};

export const calculateTotalPrice = (services, packages = []) => {
  const servicesTotal = services.reduce((total, service) => total + (service.price || 0), 0);
  const packagesTotal = packages.reduce((total, pkg) => total + (pkg.price || 0), 0);
  return servicesTotal + packagesTotal;
};

export const generateBookingReference = () => {
  const prefix = 'BCS'; // Bright Car Spa
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone) => {
  const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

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

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const getInitials = (name) => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const sortByDate = (items, dateField = 'createdAt', ascending = false) => {
  return [...items].sort((a, b) => {
    const dateA = a[dateField]?.toDate ? a[dateField].toDate() : new Date(a[dateField]);
    const dateB = b[dateField]?.toDate ? b[dateField].toDate() : new Date(b[dateField]);
    return ascending ? dateA - dateB : dateB - dateA;
  });
};

export const groupByDate = (items, dateField = 'createdAt') => {
  const groups = {};
  items.forEach(item => {
    const date = item[dateField]?.toDate ? item[dateField].toDate() : new Date(item[dateField]);
    const dateKey = date.toDateString();
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(item);
  });
  return groups;
};

export const filterByDateRange = (items, startDate, endDate, dateField = 'createdAt') => {
  return items.filter(item => {
    const itemDate = item[dateField]?.toDate ? item[dateField].toDate() : new Date(item[dateField]);
    return itemDate >= startDate && itemDate <= endDate;
  });
};

// src/utils/validation.js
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
  
  if (!data.name?.trim()) {
    errors.name = 'Service name is required';
  }
  
  if (!data.description?.trim()) {
    errors.description = 'Description is required';
  }
  
  if (!data.price || data.price <= 0) {
    errors.price = 'Price must be greater than 0';
  }
  
  if (!data.duration || data.duration <= 0) {
    errors.duration = 'Duration must be greater than 0';
  }
  
  if (!data.category) {
    errors.category = 'Category is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validatePackageForm = (data) => {
  const errors = {};
  
  if (!data.name?.trim()) {
    errors.name = 'Package name is required';
  }
  
  if (!data.description?.trim()) {
    errors.description = 'Description is required';
  }
  
  if (!data.price || data.price <= 0) {
    errors.price = 'Price must be greater than 0';
  }
  
  if (!data.frequency) {
    errors.frequency = 'Frequency is required';
  }
  
  if (!data.services?.length) {
    errors.services = 'Please select at least one service';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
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

