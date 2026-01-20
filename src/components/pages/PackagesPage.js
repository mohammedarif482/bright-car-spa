// src/components/pages/PackagesPage.js - Optimized version
import React, { useState, useEffect } from 'react';
import { usePackages } from '../../hooks/useServices';
import { formatCurrency } from '../../utils/helpers';
import { PACKAGE_FREQUENCY } from '../../utils/constants';
import BookingModal from '../booking/BookingModal';
import LoadingSpinner from '../common/LoadingSpinner';
import PackageCard from '../common/PackageCard';
import { Check, Star, Package } from 'lucide-react';

const PackagesPage = () => {
  const { packages, loading } = usePackages();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [filterFrequency, setFilterFrequency] = useState('all');
  const [services, setServices] = useState({});
  const [loadingServices, setLoadingServices] = useState(false);

  // Fetch all services when packages load
  useEffect(() => {
    const fetchServices = async () => {
      if (!packages || packages.length === 0) return;
      
      setLoadingServices(true);
      try {
        // Get all unique service IDs from all packages
        const allServiceIds = new Set();
        packages.forEach(pkg => {
          if (pkg.serviceIds) {
            pkg.serviceIds.forEach(id => allServiceIds.add(id));
          }
        });
        
        // Convert to array and fetch services
        const serviceIdsArray = Array.from(allServiceIds);
        console.log('Fetching services for packages:', serviceIdsArray);
        
        // For now, we'll use the serviceNames from the package data
        // In a real app, you'd fetch the actual service details
        setServices({});
        setLoadingServices(false);
      } catch (error) {
        console.error('Error fetching services:', error);
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, [packages]);

  const handleSelectPackage = (pkg) => {
    setSelectedPackage(pkg);
    setShowBookingModal(true);
  };

  const filteredPackages = filterFrequency === 'all' 
    ? packages 
    : packages.filter(pkg => pkg.frequency === filterFrequency);

  if (loading) {
    return <LoadingSpinner size="large" text="Loading packages..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">All Packages</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Choose from our value packages designed for regular car maintenance. 
            Save money with recurring services tailored to your schedule.
          </p>
        </div>

        {/* Frequency Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setFilterFrequency('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterFrequency === 'all'
                  ? 'bg-bright-blue text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Packages
            </button>
            {Object.entries(PACKAGE_FREQUENCY).map(([key, value]) => (
              <button
                key={key}
                onClick={() => setFilterFrequency(value)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterFrequency === value
                    ? 'bg-bright-blue text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Packages Grid */}
        {filteredPackages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPackages.map((pkg, index) => (
              <PackageCard
                key={pkg.id}
                package={pkg}
                services={[]} // We'll use serviceNames from the package data
                onSelect={handleSelectPackage}
                variant="default"
                isPopular={index === 0} // First package is most popular
                loadingServices={loadingServices}
                showServices={true}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No packages found</h3>
            <p className="text-gray-500">
              {filterFrequency !== 'all'
                ? `No ${filterFrequency} packages available.`
                : 'No packages available at the moment.'
              }
            </p>
          </div>
        )}

        {/* Why Choose Packages Section */}
        <div className="mt-16 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Why Choose Our Packages?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">💰</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Save Money</h3>
              <p className="text-gray-600 text-sm">
                Get up to 30% off compared to individual service bookings
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">📅</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Consistent Care</h3>
              <p className="text-gray-600 text-sm">
                Regular maintenance keeps your car looking its best year-round
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">⚡</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Priority Booking</h3>
              <p className="text-gray-600 text-sm">
                Package customers get first priority for scheduling appointments
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => {
          setShowBookingModal(false);
          setSelectedPackage(null);
        }}
        selectedServices={[]}
        selectedPackage={selectedPackage}
        onSuccess={() => {
          setSelectedPackage(null);
        }}
      />
    </div>
  );
};

export default PackagesPage;