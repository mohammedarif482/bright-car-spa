// src/components/pages/MyBookingsPage.js
import React, { useState } from 'react';
import { useBookings } from '../../hooks/useBookings';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import { BOOKING_STATUS } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';
import { Calendar, Clock, MapPin, Phone, Mail, Filter, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const MyBookingsPage = () => {
  const { bookings, loading, cancelUserBooking } = useBookings();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    const matchesSearch = booking.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.customerInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await cancelUserBooking(bookingId, 'Cancelled by customer');
        toast.success('Booking cancelled successfully');
      } catch (error) {
        toast.error('Failed to cancel booking');
      }
    }
  };

  if (loading) {
    return <LoadingSpinner size="large" text="Loading your bookings..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
          <p className="text-gray-600">Manage and track all your car wash appointments</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              {/* Status Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  {Object.values(BOOKING_STATUS).map(status => (
                    <option key={status} value={status} className="capitalize">
                      {status.replace('-', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 text-sm">
              <div className="text-center">
                <div className="font-bold text-blue-600">{bookings.length}</div>
                <div className="text-gray-500">Total</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-green-600">
                  {bookings.filter(b => b.status === 'completed').length}
                </div>
                <div className="text-gray-500">Completed</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-yellow-600">
                  {bookings.filter(b => b.status === 'pending').length}
                </div>
                <div className="text-gray-500">Pending</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={handleCancelBooking}
                onViewDetails={setSelectedBooking}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-500 mb-6">
              {statusFilter === 'all' 
                ? "You haven't made any bookings yet." 
                : `No ${statusFilter} bookings found.`
              }
            </p>
            <button
              onClick={() => window.location.href = '/services'}
              className="bg-bright-blue text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Book Your First Service
            </button>
          </div>
        )}

        {/* Booking Details Modal */}
        {selectedBooking && (
          <BookingDetailsModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onCancel={handleCancelBooking}
          />
        )}
      </div>
    </div>
  );
};

// Booking Card Component
const BookingCard = ({ booking, onCancel, onViewDetails }) => {
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">
                Booking #{booking.reference || booking.id.slice(-6).toUpperCase()}
              </h3>
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                {booking.status.replace('-', ' ').toUpperCase()}
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                {formatCurrency(booking.totalAmount || 0)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              {formatDate(booking.scheduledDate)}
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              {booking.scheduledTime}
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              {booking.location?.address?.substring(0, 50)}...
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 mr-2">🚗</span>
              {booking.package ? (
                <span>{booking.package.name}</span>
              ) : (
                <span>{booking.services?.length || 0} service(s)</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 lg:mt-0 lg:ml-6 flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => onViewDetails(booking)}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            View Details
          </button>
          {canCancel && (
            <button
              onClick={() => onCancel(booking.id)}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Booking Details Modal Component
const BookingDetailsModal = ({ booking, onClose, onCancel }) => {
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          {/* Booking Info */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Booking ID</label>
                <p className="mt-1 text-gray-900">#{booking.reference || booking.id.slice(-6).toUpperCase()}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${getStatusColor(booking.status)}`}>
                  {booking.status.replace('-', ' ').toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <p className="mt-1 text-gray-900">{formatDate(booking.scheduledDate)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Time</label>
                <p className="mt-1 text-gray-900">{booking.scheduledTime}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Location</label>
              <p className="mt-1 text-gray-900">{booking.location?.address}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Customer Information</label>
              <div className="mt-1 space-y-1">
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{booking.customerInfo?.email}</span>
                </div>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{booking.customerInfo?.phone}</span>
                </div>
              </div>
            </div>

            {booking.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <p className="mt-1 text-gray-900">{booking.notes}</p>
              </div>
            )}

            {/* Service/Package Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Service Details</label>
              <div className="mt-2 space-y-3">
                {booking.package ? (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-blue-600">📦 {booking.package.name}</span>
                      <span className="text-sm font-medium">
                        {booking.package.discountedPrice 
                          ? `€${booking.package.discountedPrice} (was €${booking.package.originalPrice})`
                          : `€${booking.package.originalPrice}`
                        }
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{booking.package.description}</p>
                    {booking.package.serviceNames && booking.package.serviceNames.length > 0 && (
                      <div className="text-xs text-gray-500">
                        <span className="font-medium">Included services:</span>
                        <div className="mt-1 space-y-1">
                          {booking.package.serviceNames.map((serviceName, index) => (
                            <div key={index} className="flex items-center">
                              <span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>
                              {serviceName}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {booking.services?.map((service, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{service.name}</span>
                          <span className="text-sm font-medium">€{service.price}</span>
                        </div>
                        {service.description && (
                          <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                        )}
                      </div>
                    ))}
                    {(!booking.services || booking.services.length === 0) && (
                      <p className="text-gray-500 text-sm">No services selected</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total Amount:</span>
                <span className="text-blue-600">{formatCurrency(booking.totalAmount || 0)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex justify-end space-x-4">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
            {canCancel && (
              <button
                onClick={() => {
                  onCancel(booking.id);
                  onClose();
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyBookingsPage;