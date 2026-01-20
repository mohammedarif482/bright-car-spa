// src/components/common/PackageCard.js
import React from 'react';
import { formatCurrency } from '../../utils/helpers';
import { Check, Star, Package, Clock } from 'lucide-react';

const PackageCard = ({ 
  package: pkg, 
  services = [], 
  onSelect, 
  variant = 'default', // 'default' or 'dark'
  isPopular = false,
  loadingServices = false,
  showServices = true
}) => {
  const packagePrice = pkg.discountedPrice || pkg.price || 0;
  const originalPrice = pkg.originalPrice;
  
  // Get package services
  const packageServices = services.filter(service => 
    pkg.serviceIds?.includes(service.id)
  );
  
  const totalDuration = packageServices.reduce((sum, service) => sum + (service.duration || 0), 0);
  
  // Get service names from serviceNames array if available, otherwise from services array
  const serviceNames = pkg.serviceNames || packageServices.map(service => service.name);
  
  const defaultFeatures = [
    'Mobile service at your location',
    'Professional equipment & products',
    'Flexible scheduling'
  ];

  // Dark variant (for home page)
  if (variant === 'dark') {
    return (
      <div className="bg-gray-900 rounded-lg overflow-hidden text-white relative group hover:transform hover:scale-105 transition-all duration-300">
        {/* Package Image or Placeholder */}
        {pkg.imageUrl ? (
          <div className="h-48 overflow-hidden">
            <img 
              src={pkg.imageUrl} 
              alt={pkg.name}
              className="w-full h-full object-cover"
            />
            {pkg.isPremium && (
              <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <Star className="w-3 h-3 mr-1" />
                Premium
              </div>
            )}
          </div>
        ) : (
          <div className="h-48 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center relative">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-400 mb-2">
                {pkg.name?.charAt(0) || 'P'}
              </div>
              <div className="text-sm text-gray-300 uppercase tracking-wide">
                Package
              </div>
            </div>
            {pkg.isPremium && (
              <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <Star className="w-3 h-3 mr-1" />
                Premium
              </div>
            )}
          </div>
        )}
        
        <div className="p-6">
          {/* Package Header */}
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold">{pkg.name || 'Unnamed Package'}</h3>
            <div className="text-right">
              {originalPrice && originalPrice > packagePrice && (
                <div className="text-sm text-gray-400 line-through">
                  {formatCurrency(originalPrice)}
                </div>
              )}
              <span className="text-2xl font-bold text-blue-400">
                {formatCurrency(packagePrice)}
              </span>
            </div>
          </div>
          
          <p className="text-gray-300 text-sm mb-4 leading-relaxed">
            {pkg.description || 'No description available'}
          </p>

          {/* Included Services */}
          {showServices && serviceNames && serviceNames.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-300 mb-2 flex items-center">
                <Package className="w-4 h-4 mr-1" />
                Includes:
              </h4>
              <ul className="space-y-1">
                {serviceNames.slice(0, 3).map((serviceName, index) => (
                  <li key={index} className="flex items-center text-xs text-gray-400">
                    <Check className="w-3 h-3 text-green-400 mr-2 flex-shrink-0" />
                    {serviceName}
                  </li>
                ))}
                {serviceNames.length > 3 && (
                  <li className="text-xs text-gray-500">
                    +{serviceNames.length - 3} more services
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Duration */}
          {totalDuration > 0 && (
            <div className="flex items-center text-xs text-gray-400 mb-4">
              <Clock className="w-3 h-3 mr-1" />
              {totalDuration} minutes total
            </div>
          )}

          <button
            onClick={() => onSelect(pkg)}
            className="w-full bg-bright-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Select Package
          </button>
        </div>
      </div>
    );
  }

  // Default variant (for packages page)
  return (
    <div className={`relative bg-white rounded-lg shadow-lg overflow-hidden transition-transform hover:scale-105 ${
      isPopular ? 'ring-2 ring-blue-500' : ''
    }`}>
      {isPopular && (
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center">
            <Star className="w-3 h-3 mr-1" />
            Most Popular
          </div>
        </div>
      )}
      
      {/* Package Image */}
      {pkg.imageUrl ? (
        <div className="h-48 overflow-hidden relative">
          <img 
            src={pkg.imageUrl} 
            alt={pkg.name}
            className="w-full h-full object-cover"
          />
          {pkg.isPremium && (
            <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center">
              <Star className="w-3 h-3 mr-1" />
              Premium
            </div>
          )}
        </div>
      ) : (
        <div className="h-48 bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center relative">
          <div className="text-center">
            <Package className="w-12 h-12 text-blue-400 mx-auto mb-2" />
            <div className="text-sm text-blue-600 font-medium">Package</div>
          </div>
          {pkg.isPremium && (
            <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center">
              <Star className="w-3 h-3 mr-1" />
              Premium
            </div>
          )}
        </div>
      )}
      
      <div className="p-6">
        {/* Package Header */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
          <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
          <div className="text-center">
            {originalPrice && originalPrice > packagePrice && (
              <div className="text-sm text-gray-500 line-through mb-1">
                {formatCurrency(originalPrice)}
              </div>
            )}
            <span className="text-4xl font-bold text-blue-600">
              {formatCurrency(packagePrice)}
            </span>
            {pkg.discountPercentage && (
              <div className="text-sm text-green-600 font-medium mt-1">
                Save {pkg.discountPercentage}%
              </div>
            )}
          </div>
        </div>

        {/* Included Services */}
        {showServices && (loadingServices || serviceNames.length > 0) && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
              <Package className="w-4 h-4 mr-1" />
              Included Services:
            </h4>
            {loadingServices ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center">
                    <div className="w-4 h-4 bg-gray-200 rounded mr-2 animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded flex-1 animate-pulse"></div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-2">
                {serviceNames.map((serviceName, index) => (
                  <li key={index} className="flex items-center text-sm text-gray-600">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    {serviceName}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Duration */}
        {totalDuration > 0 && (
          <div className="mb-6">
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <Clock className="w-4 h-4 mr-2" />
              <span className="font-medium">Total Duration:</span>
              <span className="ml-2">{totalDuration} minutes</span>
            </div>
          </div>
        )}

        {/* Additional Features */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            Additional Benefits:
          </h4>
          <ul className="space-y-2">
            {defaultFeatures.map((feature, index) => (
              <li key={index} className="flex items-center text-sm text-gray-600">
                <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Action Button */}
        <button
          onClick={() => onSelect(pkg)}
          disabled={loadingServices}
          className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
            isPopular
              ? 'bg-bright-blue text-white hover:bg-blue-700 disabled:bg-gray-400'
              : 'bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:bg-gray-50'
          }`}
        >
          {loadingServices ? 'Loading...' : 'Select Package'}
        </button>
      </div>
    </div>
  );
};

export default PackageCard;

