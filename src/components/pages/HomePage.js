// src/components/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useServices, usePackages } from '../../hooks/useServices';
import BookingModal from '../booking/BookingModal';
import LoadingSpinner from '../common/LoadingSpinner';
import PackageCard from '../common/PackageCard';

const HomePage = () => {
  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const { packages, loading: packagesLoading, error: packagesError } = usePackages();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [debugMode, setDebugMode] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log('=== HomePage Debug Info ===');
    console.log('Services:', services);
    console.log('Services type:', typeof services);
    console.log('Services is array:', Array.isArray(services));
    console.log('Services length:', services?.length);
    console.log('Services loading:', servicesLoading);
    console.log('Services error:', servicesError);
    console.log('Packages:', packages);
    console.log('Packages type:', typeof packages);
    console.log('Packages is array:', Array.isArray(packages));
    console.log('Packages length:', packages?.length);
    console.log('Packages loading:', packagesLoading);
    console.log('Packages error:', packagesError);
    console.log('========================');
  }, [services, servicesLoading, servicesError, packages, packagesLoading, packagesError]);

  // Mock services for fallback
  const mockServices = [
    { id: 1, name: 'Exterior Foam Wash', price: 25, duration: 30 }
  ];

  // Mock packages for fallback
  const mockPackages = [
    {
      id: 'mock-basic',
      name: 'Basic Monthly Package',
      description: 'Essential car cleaning service performed monthly at your location',
      price: 35,
      frequency: 'monthly',
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 'mock-premium',
      name: 'Premium Bi-Weekly Package',
      description: 'Comprehensive interior and exterior cleaning every two weeks',
      price: 65,
      frequency: 'bi-weekly',
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 'mock-luxury',
      name: 'Luxury Weekly Package',
      description: 'Full-service premium detailing with wax and protection every week',
      price: 95,
      frequency: 'weekly',
      isActive: true,
      createdAt: new Date()
    }
  ];

  // Use real data if available, otherwise use mock data
  const displayServices = services && services.length > 0 ? services : mockServices;
  const displayPackages = packages && packages.length > 0 ? packages : mockPackages;
  const hasRealServices = services && services.length > 0;
  const hasRealPackages = packages && packages.length > 0;

  const handlePackageSelect = (selectedPackage) => {
    // For now, just open the booking modal
    setShowBookingModal(true);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6">
              Professional Mobile Car Wash
            </h1>
            <p className="text-xl mb-8 max-w-3xl mx-auto">
              We bring the car wash to you! Professional cleaning services at your doorstep. 
              Save time and keep your car looking its best with our convenient mobile service.
            </p>
            <button 
              onClick={() => setShowBookingModal(true)}
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Book Your Service Now
            </button>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              From basic washes to premium detailing, we offer a range of services to keep your car looking its best.
            </p>
            {hasRealServices && (
              <p className="text-green-600 text-sm mt-2">
                ✓ Showing {services.length} live services from database
              </p>
            )}
          </div>

          {displayServices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {displayServices.slice(0, 3).map((service) => (
                <div 
                  key={service.id} 
                  className="bg-gray-50 rounded-lg p-6 text-center hover:shadow-lg transition-shadow"
                >
                  <div className="w-16 h-16 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white text-2xl">🚗</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.name}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  <div className="text-2xl font-bold text-bright-blue mb-4">
                    €{service.price}
                  </div>
                  <button
                    onClick={() => setShowBookingModal(true)}
                    className="bg-bright-blue text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No services available at the moment.</p>
              {servicesError && (
                <p className="text-red-500 text-sm mt-2">Error: {servicesError}</p>
              )}
            </div>
          )}

          <div className="text-center mt-8">
            <Link 
              to="/services"
              className="bg-bright-blue text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              View All Services
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Packages */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Packages</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Save more with our specially curated packages designed for regular car maintenance.
              Choose the frequency that works best for you.
            </p>
            {hasRealPackages && (
              <p className="text-green-600 text-sm mt-2">
                ✓ Showing {packages.length} live packages from database
              </p>
            )}
          </div>

          {displayPackages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {displayPackages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  package={pkg}
                  services={services}
                  onSelect={handlePackageSelect}
                  variant="dark"
                  showServices={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No packages available at the moment.</p>
              {packagesError && (
                <p className="text-red-500 text-sm mt-2">Error: {packagesError}</p>
              )}
            </div>
          )}

          <div className="text-center mt-8">
            <Link 
              to="/packages"
              className="bg-bright-blue text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              View All Packages
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Bright Car Spa?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We bring professional car care directly to your doorstep with experienced staff and premium products.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Mobile Service</h3>
              <p className="text-gray-600">
                We come to you! No need to drive anywhere. Our mobile units bring all the equipment needed.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Professional Quality</h3>
              <p className="text-gray-600">
                Trained professionals using premium products and equipment for exceptional results every time.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-bright-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Flexible Scheduling</h3>
              <p className="text-gray-600">
                Book services at your convenience with flexible time slots that work with your schedule.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-bright-blue py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Your Car Sparkling Clean?
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Book your mobile car wash service today and experience the convenience of professional car care at your location.
          </p>
          <button 
            onClick={() => setShowBookingModal(true)}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Book Your Service Now
          </button>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        selectedServices={[]}
        selectedPackage={null}
        onSuccess={(bookingId) => {
          console.log('Booking created:', bookingId);
        }}
      />
    </div>
  );
};

export default HomePage;