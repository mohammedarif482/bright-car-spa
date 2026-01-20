//src/components/admin/PackageManager.js
import React, { useState, useRef } from 'react';
import { useServices, usePackages } from '../../hooks/useServices';
import { createPackage, updatePackage, deletePackage } from '../../services/adminService';
import { validatePackageForm } from '../../utils/validation';
import { formatCurrency } from '../../utils/helpers';
import { compressImage } from '../../services/imageService';
import LoadingSpinner from '../common/LoadingSpinner';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Save,
  X,
  Package,
  Upload,
  Image as ImageIcon,
  Star,
  Percent,
  Check,
  Minus,
  Settings
} from 'lucide-react';
import { toast } from 'react-toastify';

const PackageManager = () => {
  const { services } = useServices(true);
  const { packages, loading, refresh } = usePackages(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
//   const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    // type: '',
    originalPrice: 0,
    discountedPrice: '',
    discountPercentage: '',
    isActive: true,
    isPremium: false,
    validityDays: '',
    serviceIds: []
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [formLoading, setFormLoading] = useState(false);

  // Calculate original price based on selected services
  const calculateOriginalPrice = (serviceIds) => {
    return serviceIds.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service ? service.price : 0);
    }, 0);
  };

  // Calculate discount percentage
  const calculateDiscountPercentage = (original, discounted) => {
    if (!original || !discounted) return 0;
    return Math.round(((original - discounted) / original) * 100);
  };

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pkg.description?.toLowerCase().includes(searchTerm.toLowerCase());
    // const matchesType = typeFilter === 'all' || pkg.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && pkg.isActive) ||
                         (statusFilter === 'inactive' && !pkg.isActive);
    
    return matchesSearch  && matchesStatus;
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue = type === 'checkbox' ? checked : value;

    setFormData(prev => {
      const updated = { ...prev, [name]: newValue };

      // Auto-calculate prices when services change
      if (name === 'serviceIds') {
        const originalPrice = calculateOriginalPrice(newValue);
        updated.originalPrice = originalPrice;
        
        // Recalculate discount percentage if discounted price exists
        if (updated.discountedPrice) {
          updated.discountPercentage = calculateDiscountPercentage(originalPrice, Number(updated.discountedPrice));
        }
      }

      // Auto-calculate discount percentage when discounted price changes
      if (name === 'discountedPrice') {
        updated.discountPercentage = calculateDiscountPercentage(updated.originalPrice, Number(newValue));
      }

      // Auto-calculate discounted price when discount percentage changes
      if (name === 'discountPercentage') {
        const discountAmount = (updated.originalPrice * Number(newValue)) / 100;
        updated.discountedPrice = (updated.originalPrice - discountAmount).toFixed(2);
      }

      return updated;
    });
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleServiceToggle = (serviceId) => {
    const newServiceIds = formData.serviceIds.includes(serviceId)
      ? formData.serviceIds.filter(id => id !== serviceId)
      : [...formData.serviceIds, serviceId];

    handleInputChange({
      target: { name: 'serviceIds', value: newServiceIds }
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPEG, PNG, and WebP images are allowed');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      const compressedFile = await compressImage(file);
      setImageFile(compressedFile);
      setRemoveImage(false);
      
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(compressedFile);

      if (errors.image) {
        setErrors(prev => ({ ...prev, image: '' }));
      }
    } catch (error) {
      toast.error('Error processing image: ' + error.message);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
    //   type: '',
      originalPrice: 0,
      discountedPrice: '',
      discountPercentage: '',
      isActive: true,
      isPremium: false,
      validityDays: '',
      serviceIds: []
    });
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(false);
    setErrors({});
    setEditingPackage(null);
    setShowForm(false);
  };


const handleSubmit = async (e) => {
  e.preventDefault();
  
  console.log('Starting package submission...');
  
  const validation = validatePackageForm({
    ...formData,
    discountedPrice: Number(formData.discountedPrice),
    validityDays: formData.validityDays ? Number(formData.validityDays) : null
  });
  
  if (!validation.isValid) {
    console.log('Validation failed:', validation.errors);
    setErrors(validation.errors);
    return;
  }

  setFormLoading(true);
  
  try {
    // Get service names for the selected service IDs
    const selectedServices = services.filter(service => 
      formData.serviceIds.includes(service.id)
    );
    
    const serviceNames = selectedServices.map(service => service.name);
    
    const packageData = {
      ...formData,
      discountedPrice: Number(formData.discountedPrice),
      validityDays: formData.validityDays ? Number(formData.validityDays) : null,
      discountPercentage: Number(formData.discountPercentage),
      serviceNames: serviceNames // Add this line to store service names
    };

    console.log('Package data prepared:', packageData);

    if (editingPackage) {
      console.log('Updating package:', editingPackage.id);
      await updatePackage(editingPackage.id, packageData, imageFile, removeImage);
      toast.success('Package updated successfully!');
    } else {
      console.log('Creating new package...');
      await createPackage(packageData, imageFile);
      toast.success('Package created successfully!');
    }
    
    console.log('Package operation completed, resetting form...');
    
    // Close the modal first
    setShowForm(false);
    
    // Reset form data
    setFormData({
      name: '',
      description: '',
      originalPrice: 0,
      discountedPrice: '',
      discountPercentage: '',
      isActive: true,
      isPremium: false,
      validityDays: '',
      serviceIds: []
    });
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(false);
    setErrors({});
    setEditingPackage(null);
    
    console.log('Refreshing packages list...');
    // Then refresh the packages list
    try {
      await refresh();
      console.log('Packages list refreshed successfully');
    } catch (refreshError) {
      console.error('Error refreshing packages:', refreshError);
      // Don't show error to user since the package was created successfully
    }
  } catch (error) {
    console.error('Error in package submission:', error);
    toast.error('Failed to save package: ' + error.message);
  } finally {
    console.log('Setting formLoading to false');
    setFormLoading(false);
  }
};

  const handleEdit = (pkg) => {
    setFormData({
      name: pkg.name,
      description: pkg.description || '',
    //   type: pkg.type || '',
      originalPrice: pkg.originalPrice,
      discountedPrice: pkg.discountedPrice.toString(),
      discountPercentage: pkg.discountPercentage.toString(),
      isActive: pkg.isActive,
      isPremium: pkg.isPremium || false,
      validityDays: pkg.validityDays ? pkg.validityDays.toString() : '',
      serviceIds: pkg.serviceIds || []
    });
    
    if (pkg.imageUrl) {
      setImagePreview(pkg.imageUrl);
    }
    
    setEditingPackage(pkg);
    setShowForm(true);
  };

  const handleDelete = async (packageId) => {
    if (window.confirm('Are you sure you want to delete this package? This action cannot be undone.')) {
      try {
        await deletePackage(packageId);
        toast.success('Package deleted successfully!');
        await refresh();
      } catch (error) {
        toast.error('Failed to delete package: ' + error.message);
      }
    }
  };

  if (loading) {
    return <LoadingSpinner size="large" text="Loading packages..." />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Package Management</h1>
          <p className="text-gray-600 mt-1">Create and manage service packages with discounts</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Package</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Packages" 
          value={packages.length} 
          icon={Package}
          color="blue"
        />
        <StatCard 
          title="Active Packages" 
          value={packages.filter(p => p.isActive).length} 
          icon={Package}
          color="green"
        />
        <StatCard 
          title="Avg Discount" 
          value={`${Math.round(packages.reduce((sum, p) => sum + (p.discountPercentage || 0), 0) / packages.length || 0)}%`} 
          icon={Percent}
          color="purple"
        />
        <StatCard 
          title="Premium Packages" 
          value={packages.filter(p => p.isPremium).length} 
          icon={Star}
          color="yellow"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search packages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                {Object.entries(PACKAGE_TYPES).map(([key, value]) => (
                  <option key={key} value={value} className="capitalize">
                    {value}
                  </option>
                ))}
              </select>
            </div> */}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            {filteredPackages.length} of {packages.length} packages
          </div>
        </div>
      </div>

      {/* Packages Grid */}
      {filteredPackages.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPackages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              package={pkg}
              services={services}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No packages found</h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || statusFilter !== 'all'
              ? 'No packages match your current filters.'
              : 'Get started by creating your first package.'
            }
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Add New Package
          </button>
        </div>
      )}

      {/* Package Form Modal */}
      {showForm && (
        <PackageFormModal
          formData={formData}
          errors={errors}
          loading={formLoading}
          isEditing={!!editingPackage}
          imagePreview={imagePreview}
          services={services}
          onSubmit={handleSubmit}
          onChange={handleInputChange}
          onServiceToggle={handleServiceToggle}
          onImageChange={handleImageChange}
          onRemoveImage={handleRemoveImage}
          onClose={resetForm}
        />
      )}
    </div>
  );
};

// Package Card Component
const PackageCard = ({ package: pkg, services, onEdit, onDelete }) => {
  const packageServices = services.filter(service => 
    pkg.serviceIds?.includes(service.id)
  );

  const totalDuration = packageServices.reduce((sum, service) => sum + service.duration, 0);

  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden ${!pkg.isActive ? 'opacity-60' : ''}`}>
      {/* Package Image */}
      {pkg.imageUrl ? (
        <div className="h-48 bg-gray-200 overflow-hidden relative">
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
        <div className="h-48 bg-gray-100 flex items-center justify-center relative">
          <ImageIcon className="w-12 h-12 text-gray-400" />
          {pkg.isPremium && (
            <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center">
              <Star className="w-3 h-3 mr-1" />
              Premium
            </div>
          )}
        </div>
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{pkg.name}</h3>
            <p className="text-gray-600 text-sm line-clamp-2">
              {pkg.description || 'No description provided'}
            </p>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={() => onEdit(pkg)}
              className="text-blue-600 hover:text-blue-800 p-1"
              title="Edit Package"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(pkg.id)}
              className="text-red-600 hover:text-red-800 p-1"
              title="Delete Package"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Price Information */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500 line-through">
              {formatCurrency(pkg.originalPrice)}
            </span>
            <span className="text-lg font-bold text-green-600">
              {formatCurrency(pkg.discountedPrice)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-600">You save:</span>
            <span className="text-sm font-semibold text-red-600">
              {pkg.discountPercentage}% ({formatCurrency(pkg.originalPrice - pkg.discountedPrice)})
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Services:</span>
            <span className="text-sm text-gray-900">{packageServices.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Duration:</span>
            <span className="text-sm text-gray-900">{totalDuration} minutes</span>
          </div>
          {/* {pkg.type && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Type:</span>
              <span className="text-sm text-gray-900 capitalize">{pkg.type}</span>
            </div>
          )} */}
          {pkg.validityDays && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Validity:</span>
              <span className="text-sm text-gray-900">{pkg.validityDays} days</span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Status:</span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              pkg.isActive 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {pkg.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Services List */}
        {packageServices.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Included Services:</h4>
            <div className="space-y-1">
              {packageServices.map((service) => (
                <div key={service.id} className="flex items-center text-xs text-gray-600">
                  <Check className="w-3 h-3 text-green-500 mr-2" />
                  <span>{service.name}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 pt-2 border-t border-gray-200">
              <div className="flex justify-between items-center text-xs text-gray-600">
                <span>Total Duration:</span>
                <span className="font-medium">{totalDuration} minutes</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Package Form Modal Component
const PackageFormModal = ({ 
  formData, 
  errors, 
  loading, 
  isEditing, 
  imagePreview,
  services,
  onSubmit, 
  onChange, 
  onServiceToggle,
  onImageChange,
  onRemoveImage,
  onClose 
}) => {
  const fileInputRef = useRef(null);

  const selectedServices = services.filter(service => 
    formData.serviceIds.includes(service.id)
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? 'Edit Package' : 'Add New Package'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Package Image
                  </label>
                  
                  {imagePreview ? (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-32 object-cover rounded-lg border-2 border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={onRemoveImage}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50"
                    >
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-600">Click to upload image</span>
                      <span className="text-xs text-gray-500">PNG, JPG, WebP (max 5MB)</span>
                    </div>
                  )}
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onImageChange}
                    className="hidden"
                  />
                  {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
                </div>

                {/* Basic Information */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={onChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter package name"
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={onChange}
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.description ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter package description"
                  />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                </div>

                {/* <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type *
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={onChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.type ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select type</option>
                      {Object.entries(PACKAGE_TYPES).map(([key, value]) => (
                        <option key={key} value={value} className="capitalize">
                          {value}
                        </option>
                      ))}
                    </select>
                    {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Validity (Days)
                    </label>
                    <input
                      type="number"
                      name="validityDays"
                      value={formData.validityDays}
                      onChange={onChange}
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="30"
                    />
                  </div>
                </div> */}

                {/* Pricing */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Pricing</h3>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Original Price (Auto-calculated)
                      </label>
                      <div className="text-lg font-semibold text-gray-900">
                        {formatCurrency(formData.originalPrice)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Discounted Price (€) *
                        </label>
                        <input
                          type="number"
                          name="discountedPrice"
                          value={formData.discountedPrice}
                          onChange={onChange}
                          min="0"
                          step="0.01"
                          max={formData.originalPrice}
                          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            errors.discountedPrice ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="0.00"
                        />
                        {errors.discountedPrice && <p className="text-red-500 text-xs mt-1">{errors.discountedPrice}</p>}
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Discount (%)
                        </label>
                        <input
                          type="number"
                          name="discountPercentage"
                          value={formData.discountPercentage}
                          onChange={onChange}
                          min="0"
                          max="100"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="0"
                        />
                      </div>
                    </div>

                    {formData.originalPrice > 0 && formData.discountedPrice && (
                      <div className="text-sm text-green-600">
                        Customer saves: {formatCurrency(formData.originalPrice - Number(formData.discountedPrice))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={onChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Active (visible to customers)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="isPremium"
                      checked={formData.isPremium}
                      onChange={onChange}
                      className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Premium Package (featured)
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column - Services Selection */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Services *
                  </label>
                  
                  {services.length > 0 ? (
                    <div className="space-y-2 max-h-96 overflow-y-auto border border-gray-300 rounded-lg p-3">
                      {services.filter(service => service.isActive).map((service) => (
                        <div
                          key={service.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            formData.serviceIds.includes(service.id)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => onServiceToggle(service.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center">
                                <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center ${
                                  formData.serviceIds.includes(service.id)
                                    ? 'border-blue-500 bg-blue-500'
                                    : 'border-gray-300'
                                }`}>
                                  {formData.serviceIds.includes(service.id) && (
                                    <Check className="w-3 h-3 text-white" />
                                  )}
                                </div>
                                <div>
                                  <h4 className="font-medium text-gray-900">{service.name}</h4>
                                  <p className="text-xs text-gray-600">{service.description}</p>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-semibold text-blue-600">
                                {formatCurrency(service.price)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {service.duration} min
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Settings className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                      <p>No active services available.</p>
                      <p className="text-sm">Please create services first.</p>
                    </div>
                  )}
                  
                  {errors.serviceIds && <p className="text-red-500 text-xs mt-1">{errors.serviceIds}</p>}
                </div>

                {/* Selected Services Summary */}
                {selectedServices.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Selected Services ({selectedServices.length})
                    </h4>
                    <div className="space-y-2">
                      {selectedServices.map((service) => (
                        <div key={service.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-900">{service.name}</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-gray-600">{service.duration}min</span>
                            <span className="font-semibold text-blue-600">
                              {formatCurrency(service.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onServiceToggle(service.id)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-gray-200">
                        <div className="flex justify-between font-semibold">
                          <span>Total Original Price:</span>
                          <span>{formatCurrency(formData.originalPrice)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || formData.serviceIds.length === 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                title={formData.serviceIds.length === 0 ? "Please select at least one service" : ""}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    {isEditing ? 'Update Package' : 'Create Package'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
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
export default PackageManager;