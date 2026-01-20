// src/components/booking/BookingModal.js
import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, User, Mail, Phone, ChevronDown, RefreshCw, Truck } from 'lucide-react';
import { saveCustomerDetails, getCustomerDetails, saveAddress, getAddressHistory } from '../../services/customerService';
import { createBooking } from '../../services/bookingService';
import { getVansByLocation } from '../../services/vanService';
import { toast } from 'react-toastify';

const BookingModal = ({ 
  isOpen, 
  onClose, 
  selectedServices = [], 
  selectedPackage = null,
  onSuccess 
}) => {
  const [formData, setFormData] = useState({
    customerInfo: {
      name: '',
      email: '',
      phone: ''
    },
    location: {
      address: ''
    },
    scheduledDate: '',
    scheduledTime: '',
    scheduleType: 'one-time', // 'one-time', 'weekly', 'biweekly', 'monthly'
    notes: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [addressHistory, setAddressHistory] = useState([]);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const [loadingCustomerData, setLoadingCustomerData] = useState(true);
  const [availableVans, setAvailableVans] = useState([]);
  const [loadingVans, setLoadingVans] = useState(false);
  const [locationCoordinates, setLocationCoordinates] = useState(null);

  // Calculate total price
  const totalPrice = selectedServices.reduce((sum, service) => sum + (service.price || 0), 0) + 
                    (selectedPackage?.discountedPrice || selectedPackage?.price || 0);

  // Load customer data and address history on modal open
  useEffect(() => {
    if (isOpen) {
      loadCustomerData();
    }
  }, [isOpen]);

  // Close address suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAddressSuggestions && !event.target.closest('.address-suggestions-container')) {
        setShowAddressSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAddressSuggestions]);

  const loadCustomerData = async () => {
    setLoadingCustomerData(true);
    try {
      // Load customer details
      const customerData = await getCustomerDetails();
      if (customerData) {
        setFormData(prev => ({
          ...prev,
          customerInfo: {
            ...prev.customerInfo,
            ...customerData
          }
        }));
      }

      // Load address history
      const addresses = await getAddressHistory();
      setAddressHistory(addresses);
    } catch (error) {
      console.error('Error loading customer data:', error);
    } finally {
      setLoadingCustomerData(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleAddressSelect = (address) => {
    handleInputChange('location.address', address);
    setShowAddressSuggestions(false);
    // Try to get coordinates for the selected address
    getCoordinatesForAddress(address);
  };

  const getCoordinatesForAddress = async (address) => {
    try {
      // This is a simplified geocoding. In production, you'd use a proper geocoding service
      // For now, we'll use a mock implementation
      const mockCoordinates = {
        latitude: 52.3676 + (Math.random() - 0.5) * 0.1, // Amsterdam area with some randomness
        longitude: 4.9041 + (Math.random() - 0.5) * 0.1
      };
      
      setLocationCoordinates(mockCoordinates);
      handleInputChange('location.latitude', mockCoordinates.latitude);
      handleInputChange('location.longitude', mockCoordinates.longitude);
      
      // Check for available vans in this area
      await checkVanAvailability(mockCoordinates.latitude, mockCoordinates.longitude);
    } catch (error) {
      console.error('Error getting coordinates:', error);
    }
  };

  const checkVanAvailability = async (latitude, longitude) => {
    try {
      setLoadingVans(true);
      const vans = await getVansByLocation(latitude, longitude);
      setAvailableVans(vans);
    } catch (error) {
      console.error('Error checking van availability:', error);
      setAvailableVans([]);
    } finally {
      setLoadingVans(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Save customer details for future use
      await saveCustomerDetails(formData.customerInfo);
      
      // Save address to history
      if (formData.location.address.trim()) {
        await saveAddress(formData.location.address.trim());
      }
      
      // Prepare booking data
      const bookingData = {
        customerInfo: formData.customerInfo,
        location: formData.location,
        scheduledDate: formData.scheduledDate,
        scheduledTime: formData.scheduledTime,
        scheduleType: formData.scheduleType,
        notes: formData.notes,
        services: selectedServices,
        package: selectedPackage,
        totalAmount: totalPrice
      };

      // Create booking using the booking service
      const bookingId = await createBooking(bookingData);
      
      toast.success('Booking created successfully!');
      onSuccess && onSuccess(bookingId);
      onClose();
      
      // Reset form
      setFormData({
        customerInfo: { name: '', email: '', phone: '' },
        location: { address: '' },
        scheduledDate: '',
        scheduledTime: '',
        scheduleType: 'one-time',
        notes: ''
      });
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getScheduleDescription = () => {
    switch (formData.scheduleType) {
      case 'weekly':
        return 'Every week on the same day';
      case 'biweekly':
        return 'Every 2 weeks on the same day';
      case 'monthly':
        return 'Every month on the same date';
      default:
        return 'One-time service';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Book Your Service</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Selected Services/Package Summary */}
        {(selectedServices.length > 0 || selectedPackage) && (
          <div className="p-6 bg-gray-50 border-b">
            <h3 className="font-semibold text-gray-900 mb-3">Selected Items</h3>
            
            {selectedServices.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Services:</h4>
                <div className="space-y-2">
                  {selectedServices.map((service) => (
                    <div key={service.id} className="flex justify-between items-center text-sm">
                      <span>{service.name}</span>
                      <span className="font-medium">€{service.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {selectedPackage && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Package:</h4>
                <div className="flex justify-between items-center text-sm">
                  <span>{selectedPackage.name}</span>
                  <span className="font-medium">€{selectedPackage.discountedPrice || selectedPackage.price}</span>
                </div>
              </div>
            )}
            
            <div className="flex justify-between items-center font-bold text-lg border-t pt-2">
              <span>Total:</span>
              <span className="text-blue-600">€{totalPrice}</span>
            </div>
          </div>
        )}

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Customer Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Customer Information
              {loadingCustomerData && (
                <RefreshCw className="w-4 h-4 ml-2 animate-spin text-gray-400" />
              )}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.customerInfo.name}
                  onChange={(e) => handleInputChange('customerInfo.name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.customerInfo.phone}
                  onChange={(e) => handleInputChange('customerInfo.phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your phone number"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.customerInfo.email}
                  onChange={(e) => handleInputChange('customerInfo.email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your email address"
                  required
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Service Location
            </h3>
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address *
              </label>
              <div className="relative">
                <textarea
                  value={formData.location.address}
                  onChange={(e) => {
                    handleInputChange('location.address', e.target.value);
                    // Auto-check van availability when address changes
                    if (e.target.value.length > 10) {
                      getCoordinatesForAddress(e.target.value);
                    }
                  }}
                  onFocus={() => setShowAddressSuggestions(addressHistory.length > 0)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your complete address where the service should be performed"
                  required
                />
                {addressHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddressSuggestions(!showAddressSuggestions)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${showAddressSuggestions ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </div>
              
              {/* Address Suggestions */}
              {showAddressSuggestions && addressHistory.length > 0 && (
                <div className="address-suggestions-container absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                  <div className="p-2">
                    <div className="text-xs text-gray-500 mb-2 px-2">Recent addresses:</div>
                    {addressHistory.map((address, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleAddressSelect(address)}
                        className="w-full text-left px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                      >
                        {address}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Van Availability */}
            {formData.location.address && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Truck className="w-4 h-4 mr-1" />
                  Available Vans in Your Area
                  {loadingVans && <RefreshCw className="w-4 h-4 ml-2 animate-spin" />}
                </h4>
                {loadingVans ? (
                  <div className="text-sm text-gray-500">Checking van availability...</div>
                ) : availableVans.length > 0 ? (
                  <div className="space-y-2">
                    {availableVans.slice(0, 3).map((van) => (
                      <div key={van.id} className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded-md">
                        <div className="flex items-center">
                          <Truck className="w-4 h-4 text-green-600 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-green-800">{van.name}</div>
                            <div className="text-xs text-green-600">{van.serviceRadius}km radius</div>
                          </div>
                        </div>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          Available
                        </span>
                      </div>
                    ))}
                    {availableVans.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{availableVans.length - 3} more vans available
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2">
                    ⚠️ No vans available in your area. Please contact support or try a different location.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date & Time */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule
            </h3>
            
            {/* Schedule Type */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schedule Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  { value: 'one-time', label: 'One Time' },
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'biweekly', label: 'Bi-weekly' },
                  { value: 'monthly', label: 'Monthly' }
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleInputChange('scheduleType', option.value)}
                    className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                      formData.scheduleType === option.value
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">{getScheduleDescription()}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => handleInputChange('scheduledDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time *
                </label>
                <select
                  value={formData.scheduledTime}
                  onChange={(e) => handleInputChange('scheduledTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select time</option>
                  <option value="08:00">08:00 AM</option>
                  <option value="09:00">09:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="13:00">01:00 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                  <option value="17:00">05:00 PM</option>
                </select>
              </div>
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Any special instructions or requests..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-bright-blue text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Creating Booking...
                </>
              ) : (
                'Book Now'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;