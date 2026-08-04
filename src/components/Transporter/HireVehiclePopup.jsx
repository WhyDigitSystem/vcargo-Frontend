// HireVehiclePopup.jsx
import React, { useState } from 'react';
import { X, Truck, Calendar, User, Phone, MapPin, IndianRupee } from 'lucide-react';

const HireVehiclePopup = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    vehicleNumber: '',
    vehicleType: '',
    driverName: '',
    driverPhone: '',
    hireDate: '',
    hireCost: '',
    pickupLocation: '',
    dropLocation: '',
  });

  const [errors, setErrors] = useState({});

  const vehicleTypes = [
    'Container Truck',
    'Flatbed Truck',
    'Refrigerated Truck',
    'Tanker Truck',
    'Box Truck',
    'Dump Truck',
    'Crane Truck',
    'Trailer Truck'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.vehicleNumber) newErrors.vehicleNumber = 'Vehicle number is required';
    if (!formData.vehicleType) newErrors.vehicleType = 'Vehicle type is required';
    if (!formData.driverName) newErrors.driverName = 'Driver name is required';
    if (!formData.driverPhone) newErrors.driverPhone = 'Driver phone is required';
    if (!formData.hireDate) newErrors.hireDate = 'Hire date is required';
    if (!formData.hireCost) newErrors.hireCost = 'Hire cost is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-600 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                <Truck className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Hire Vehicle</h2>
                <p className="text-xs text-white/80">Add hired vehicle details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="space-y-3">
            {/* Vehicle Number */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Number *
              </label>
              <div className="relative">
                <Truck className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  name="vehicleNumber"
                  value={formData.vehicleNumber}
                  onChange={handleChange}
                  placeholder="e.g., TN09AB1234"
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.vehicleNumber ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                  }`}
                />
              </div>
              {errors.vehicleNumber && (
                <p className="text-xs text-red-500 mt-0.5">{errors.vehicleNumber}</p>
              )}
            </div>

            {/* Vehicle Type */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Type *
              </label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                  errors.vehicleType ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                }`}
              >
                <option value="">Select Vehicle Type</option>
                {vehicleTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              {errors.vehicleType && (
                <p className="text-xs text-red-500 mt-0.5">{errors.vehicleType}</p>
              )}
            </div>

            {/* Driver Name */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Driver Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  name="driverName"
                  value={formData.driverName}
                  onChange={handleChange}
                  placeholder="e.g., Rajesh Kumar"
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.driverName ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                  }`}
                />
              </div>
              {errors.driverName && (
                <p className="text-xs text-red-500 mt-0.5">{errors.driverName}</p>
              )}
            </div>

            {/* Driver Phone */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Driver Phone *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="tel"
                  name="driverPhone"
                  value={formData.driverPhone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    errors.driverPhone ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                  }`}
                />
              </div>
              {errors.driverPhone && (
                <p className="text-xs text-red-500 mt-0.5">{errors.driverPhone}</p>
              )}
            </div>

            {/* Hire Date & Cost - 2 columns */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hire Date *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    name="hireDate"
                    value={formData.hireDate}
                    onChange={handleChange}
                    className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      errors.hireDate ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                    }`}
                  />
                </div>
                {errors.hireDate && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.hireDate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hire Cost (₹) *
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    name="hireCost"
                    value={formData.hireCost}
                    onChange={handleChange}
                    placeholder="e.g., 15000"
                    className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      errors.hireCost ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                    }`}
                  />
                </div>
                {errors.hireCost && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.hireCost}</p>
                )}
              </div>
            </div>

            {/* Pickup & Drop Location - 2 columns */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Pickup Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    name="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={handleChange}
                    placeholder="e.g., Chennai"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Drop Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    name="dropLocation"
                    value={formData.dropLocation}
                    onChange={handleChange}
                    placeholder="e.g., Bangalore"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity font-medium text-sm"
            >
              <Truck className="h-4 w-4" />
              Hire Vehicle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HireVehiclePopup;