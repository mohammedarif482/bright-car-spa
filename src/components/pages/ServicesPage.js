// src/components/pages/ServicesPage.js
import React, { useState } from 'react';
import { useServices } from '../../hooks/useServices';
import { formatCurrency } from '../../utils/helpers';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import BookingModal from '../booking/BookingModal';
import LoadingSpinner from '../common/LoadingSpinner';

const ServicesPage = () => {
  const { services, loading } = useServices();
  const [selectedServices, setSelectedServices] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');

  const toggleServiceSelection = (service) => {
    setSelectedServices(prev => {
      const isSelected = prev.find(s => s.id === service.id);
      if (isSelected) {
        return prev.filter(s => s.id !== service.id);
      } else {
        return [...prev, service];
      }
    });
  };

  const filteredServices = filterCategory === 'all' 
    ? services 
    : services.filter(service => service.category === filterCategory);

  const totalPrice = selectedServices.reduce((sum, service) => sum + service.price, 0);

  if (loading) {
    return <LoadingSpinner size="large" text="Loading services..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">All Services</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Choose from our comprehensive range of car care services. 
            Select multiple services to create your custom package.
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterCategory === 'all'
                  ? 'bg-bright-blue text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              All Services
            </button>
            {Object.entries(SERVICE_CATEGORIES).map(([key, value]) => (
              <button
                key={key}
                onClick={() => setFilterCategory(value)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  filterCategory === value
                    ? 'bg-bright-blue text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Services Summary */}
        {selectedServices.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-blue-900">
                  Selected Services ({selectedServices.length})
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedServices.map((service) => (
                    <span
                      key={service.id}
                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm"
                    >
                      {service.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totalPrice)}
                </div>
                <button
                  onClick={() => setShowBookingModal(true)}
                  className="bg-bright-blue text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors mt-2"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Services Grid */}
        {filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredServices.map((service) => {
              const isSelected = selectedServices.find(s => s.id === service.id);
              
              return (
                <div 
                  key={service.id} 
                  className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all cursor-pointer ${
                    isSelected ? 'ring-2 ring-blue-500 transform scale-105' : ''
                  }`}
                  onClick={() => toggleServiceSelection(service)}
                >
                  {/* Service Image Placeholder */}
                  <div className="h-40 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center relative">
                    <div className="text-blue-600 text-3xl font-bold">
                      {service.name.charAt(0)}
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-bright-blue text-white rounded-full w-6 h-6 flex items-center justify-center">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {service.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {service.description || 'Professional car care service'}
                    </p>
                    
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-blue-600 font-bold text-lg">
                        {formatCurrency(service.price)}
                      </span>
                      <span className="text-gray-500 text-sm">
                        {service.duration} min
                      </span>
                    </div>
                    
                    {service.category && (
                      <span className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs capitalize">
                        {service.category}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No services found</h3>
            <p className="text-gray-500">
              {filterCategory === 'all' 
                ? 'No services are currently available.' 
                : `No services found in the ${filterCategory} category.`
              }
            </p>
          </div>
        )}

        {/* Quick Service Info */}
        <div className="mt-16 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            How Our Mobile Service Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Choose Services</h3>
              <p className="text-gray-600 text-sm">
                Select the services you need and schedule a convenient time
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">We Come to You</h3>
              <p className="text-gray-600 text-sm">
                Our team arrives at your location with all necessary equipment
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Enjoy Clean Car</h3>
              <p className="text-gray-600 text-sm">
                Relax while we clean your car to perfection
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button for Mobile */}
      {selectedServices.length > 0 && (
        <div className="fixed bottom-4 right-4 md:hidden">
          <button
            onClick={() => setShowBookingModal(true)}
            className="bg-bright-blue text-white px-6 py-3 rounded-full font-semibold hover:bg-blue-700 shadow-lg flex items-center"
          >
            Book ({selectedServices.length})
            <span className="ml-2 bg-blue-700 px-2 py-1 rounded text-sm">
              {formatCurrency(totalPrice)}
            </span>
          </button>
        </div>
      )}

      {/* Booking Modal */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        selectedServices={selectedServices}
        selectedPackage={null}
        onSuccess={(bookingId) => {
          console.log('Booking created:', bookingId);
          setSelectedServices([]);
        }}
      />
    </div>
  );
};

export default ServicesPage;