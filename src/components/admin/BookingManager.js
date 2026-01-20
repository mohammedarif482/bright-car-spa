// src/components/admin/BookingManager.js
import React, { useState, useEffect } from 'react';
import { 
  getBookings, 
  updateBookingStatus, 
  deleteBooking, 
  getBookingStats
} from '../../services/bookingService';
import { BOOKING_STATUS } from '../../utils/constants';
import { formatDate, formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';
import { 
  Calendar, 
  Search, 
  Filter, 
  Eye, 
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  User,
  DollarSign,
  Package,
  Settings,
  Truck
} from 'lucide-react';
import { toast } from 'react-toastify';

const BookingManager = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    fetchBookings();
    fetchStats();
  }, [statusFilter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const filters = {};
      
      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }
      
      const bookingsData = await getBookings(filters);
      setBookings(bookingsData);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const statsData = await getBookingStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      await fetchBookings();
      await fetchStats();
      toast.success('Booking status updated successfully');
    } catch (error) {
      toast.error('Failed to update booking status');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      try {
        await deleteBooking(bookingId);
        await fetchBookings();
        await fetchStats();
        toast.success('Booking deleted successfully');
      } catch (error) {
        toast.error('Failed to delete booking');
      }
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.customerInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerInfo?.phone?.includes(searchTerm);
    
    return matchesSearch;
  });

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'confirmed': 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-purple-100 text-purple-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <LoadingSpinner size="large" text="Loading bookings..." />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Booking Management</h1>
        <p className="text-gray-600 mt-1">Manage and track all customer bookings</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Bookings" value={stats.total} icon={Calendar} color="blue" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="yellow" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="green" />
        <StatCard title="Revenue" value={formatCurrency(stats.totalRevenue)} icon={DollarSign} color="purple" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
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

            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                {Object.entries(BOOKING_STATUS).map(([key, value]) => (
                  <option key={key} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-sm text-gray-600">
            {filteredBookings.length} of {bookings.length} bookings
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredBookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Schedule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assigned Van
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map((booking) => (
                  <BookingRow
                    key={booking.id}
                    booking={booking}
                    onStatusUpdate={handleStatusUpdate}
                    onDelete={handleDeleteBooking}
                    onViewDetails={setSelectedBooking}
                    getStatusColor={getStatusColor}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== 'all'
                ? 'No bookings match your current filters.'
                : 'No bookings have been created yet.'
              }
            </p>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onStatusUpdate={handleStatusUpdate}
          getStatusColor={getStatusColor}
        />
      )}
    </div>
  );
};

// Booking Row Component
const BookingRow = ({ booking, onStatusUpdate, onDelete, onViewDetails, getStatusColor }) => {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-bright-blue rounded-full flex items-center justify-center">
            <span className="text-white font-medium text-sm">
              {booking.customerInfo?.name?.charAt(0)?.toUpperCase() || 'C'}
            </span>
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {booking.customerInfo?.name || 'No name provided'}
            </div>
            <div className="text-sm text-gray-500">{booking.customerInfo?.email}</div>
            {booking.customerInfo?.phone && (
              <div className="text-sm text-gray-500">{booking.customerInfo.phone}</div>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {booking.package ? (
            <div className="space-y-1">
              <div className="flex items-center">
                <Package className="w-4 h-4 text-blue-500 mr-1" />
                <span className="font-medium">{booking.package.name}</span>
              </div>
              <div className="text-xs text-gray-500">
                {booking.package.serviceNames?.length > 0 
                  ? `${booking.package.serviceNames.length} services included`
                  : 'Package details'
                }
              </div>
              <div className="text-xs text-gray-500">
                {booking.package.discountedPrice 
                  ? `€${booking.package.discountedPrice} (was €${booking.package.originalPrice})`
                  : `€${booking.package.originalPrice}`
                }
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {booking.services?.map((service, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm">{service.name}</span>
                  <span className="text-sm font-medium">€{service.price}</span>
                </div>
              ))}
              {booking.services?.length === 0 && (
                <span className="text-gray-500 text-sm">No services selected</span>
              )}
            </div>
          )}
          {booking.scheduleType && booking.scheduleType !== 'one-time' && (
            <div className="text-xs text-blue-600 mt-1 capitalize">
              {booking.scheduleType} schedule
            </div>
          )}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          <div className="font-medium">{formatDate(booking.scheduledDate)}</div>
          <div className="text-gray-500">{booking.scheduledTime}</div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <select
          value={booking.status}
          onChange={(e) => onStatusUpdate(booking.id, e.target.value)}
          className={`text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(booking.status)}`}
        >
          {Object.entries(BOOKING_STATUS).map(([key, value]) => (
            <option key={key} value={value}>
              {value}
            </option>
          ))}
        </select>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {formatCurrency(booking.totalAmount || 0)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {booking.assignedVan ? (
          <div className="flex items-center">
            <Truck className="w-4 h-4 text-blue-500 mr-1" />
            <div>
              <div className="text-sm font-medium text-gray-900">{booking.assignedVan.name}</div>
              <div className="text-xs text-gray-500">{booking.assignedVan.licensePlate}</div>
            </div>
          </div>
        ) : (
          <span className="text-sm text-gray-500">No van assigned</span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <button
          onClick={() => onViewDetails(booking)}
          className="text-blue-600 hover:text-blue-900 mr-2"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(booking.id)}
          className="text-red-600 hover:text-red-900"
          title="Delete Booking"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    yellow: 'bg-yellow-500'
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`${colorClasses[color]} p-3 rounded-full`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};

// Booking Details Modal Component
const BookingDetailsModal = ({ booking, onClose, onStatusUpdate, getStatusColor }) => {
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      await onStatusUpdate(booking.id, newStatus);
      onClose();
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Customer Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Customer Information
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Name</label>
                  <p className="text-sm text-gray-900">{booking.customerInfo?.name || 'No name provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p className="text-sm text-gray-900">{booking.customerInfo?.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Phone</label>
                  <p className="text-sm text-gray-900">{booking.customerInfo?.phone || 'No phone provided'}</p>
                </div>
              </div>
            </div>

            {/* Service Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Service Information
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Status</label>
                  <div className="flex items-center mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Schedule Type</label>
                  <p className="text-sm text-gray-900 capitalize">{booking.scheduleType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Total Amount</label>
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(booking.totalAmount || 0)}</p>
                </div>
              </div>
            </div>

            {/* Service Details */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Details</h3>
              {booking.package ? (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Package className="w-5 h-5 text-blue-500 mr-2" />
                      <span className="font-medium">{booking.package.name}</span>
                    </div>
                    <span className="text-sm font-medium">
                      {booking.package.discountedPrice 
                        ? `€${booking.package.discountedPrice} (was €${booking.package.originalPrice})`
                        : `€${booking.package.originalPrice}`
                      }
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{booking.package.description}</p>
                  {booking.package.serviceNames && booking.package.serviceNames.length > 0 && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">Included services:</span>
                      <div className="mt-2 space-y-1">
                        {booking.package.serviceNames.map((serviceName, index) => (
                          <div key={index} className="flex items-center text-sm text-gray-600">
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
                        <span className="text-blue-600">{formatCurrency(service.price)}</span>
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

            {/* Schedule & Location */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule & Location
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Date</label>
                  <p className="text-sm text-gray-900">{formatDate(booking.scheduledDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Time</label>
                  <p className="text-sm text-gray-900">{booking.scheduledTime}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Address</label>
                  <p className="text-sm text-gray-900">{booking.location?.address}</p>
                </div>
              </div>
            </div>

            {/* Assigned Van */}
            {booking.assignedVan && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Truck className="w-5 h-5 mr-2" />
                  Assigned Van
                </h3>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-blue-900">{booking.assignedVan.name}</div>
                      <div className="text-sm text-blue-700">License: {booking.assignedVan.licensePlate}</div>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      Assigned
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Notes */}
            {booking.notes && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                  {booking.notes}
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-8 flex justify-end space-x-4">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
            <select
              value={booking.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={updatingStatus}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.entries(BOOKING_STATUS).map(([key, value]) => (
                <option key={key} value={value}>
                  Change to {value}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingManager;