// src/components/common/LoadingSpinner.js
import React from 'react';

const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className={`${sizeClasses[size]} animate-spin`}>
        <div className="h-full w-full border-4 border-gray-200 rounded-full border-t-blue-600"></div>
      </div>
      {text && (
        <p className="mt-4 text-gray-600 text-sm">{text}</p>
      )}
    </div>
  );
};

export const FullPageLoader = ({ text = 'Loading...' }) => {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="w-16 h-16 animate-spin mx-auto">
          <div className="h-full w-full border-4 border-gray-200 rounded-full border-t-blue-600"></div>
        </div>
        <p className="mt-4 text-gray-600">{text}</p>
      </div>
    </div>
  );
};

export const ButtonSpinner = () => {
  return (
    <div className="w-4 h-4 animate-spin">
      <div className="h-full w-full border-2 border-white border-opacity-30 rounded-full border-t-white"></div>
    </div>
  );
};

export default LoadingSpinner;