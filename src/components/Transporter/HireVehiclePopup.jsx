// HireVehiclePopup.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Autocomplete } from '@react-google-maps/api';
import { useSelector } from 'react-redux';
import {
  X, Truck, Calendar, User, Phone, MapPin, IndianRupee, Loader2, AlertCircle,
} from 'lucide-react';
import { useGoogleMaps } from '../../hooks/useGoogleMaps';
import vehicleAPI from '../../api/TvehicleAPI';

const HireVehiclePopup = ({ isOpen, onClose, onSave, hire = null }) => {
  const [formData, setFormData] = useState({
    vehicleNumber: '',
    vehicleType: '',
    driverName: '',
    driverPhone: '',
    hireDate: '',
    hireCost: '',
    pickupLocation: '',
    pickupLat: null,
    pickupLng: null,
    dropLocation: '',
    dropLat: null,
    dropLng: null,
  });

  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const { isLoaded } = useGoogleMaps();
  const { user } = useSelector((state) => state.auth);
  const orgId = user?.orgId;

  const vehicleTypes = [
    'Container Truck',
    'Flatbed Truck',
    'Refrigerated Truck',
    'Tanker Truck',
    'Box Truck',
    'Dump Truck',
    'Crane Truck',
    'Trailer Truck',
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (saveError) setSaveError('');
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

  // ---- Build API payload from form data ----
  const buildPayload = () => {
    const payload = {
      orgId: orgId ?? 0,
      active: 'Active',
      branchCode: user?.branchCode ?? '',
      branchName: user?.branchName ?? '',
      createdBy: user?.userName ?? user?.email ?? '',
      vehicleNumber: formData.vehicleNumber.trim(),
      type: formData.vehicleType,
      driver: formData.driverName.trim(),
      driverPhone: formData.driverPhone.trim(),
      hireDate: formData.hireDate,             // "YYYY-MM-DD" ✔
      hireCost: Number(formData.hireCost) || 0,
      pickupLocation: formData.pickupLocation || '',
      dropLocation: formData.dropLocation || '',
    };

    // Only include id when updating an existing record
    if (hire?.id) {
      payload.id = hire.id;
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    setSaveError('');

    try {
      const payload = buildPayload();
      console.log('Hire vehicle payload:', payload);

      const response = await vehicleAPI.createUpdateHireTvehicle(payload);
      console.log('Hire vehicle response:', response);

      if (typeof onSave === 'function') {
        onSave(response?.paramObjectsMap ?? payload);
      }
      if (typeof onClose === 'function') {
        onClose();
      }
    } catch (err) {
      console.error('Failed to save hire vehicle:', err);
      setSaveError(
        err?.response?.data?.message ||
        err?.message ||
        'Failed to save. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Reset form when popup closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        vehicleNumber: '',
        vehicleType: '',
        driverName: '',
        driverPhone: '',
        hireDate: '',
        hireCost: '',
        pickupLocation: '',
        pickupLat: null,
        pickupLng: null,
        dropLocation: '',
        dropLat: null,
        dropLng: null,
      });
      setErrors({});
      setSaveError('');
      setIsSaving(false);
    }
  }, [isOpen]);

  // ---- Populate form when editing (HIRE record) ----
  useEffect(() => {
    if (!isOpen) return;

    if (hire) {
      // Debug — helps confirm the shape of the object coming in
      console.log('Populating hire form with:', hire);

      // Normalize the hireDate to YYYY-MM-DD (the <input type="date"> format)
      const normalizeDate = (val) => {
        if (!val) return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
        try {
          const d = new Date(val);
          if (isNaN(d.getTime())) return '';
          return d.toISOString().split('T')[0];
        } catch {
          return '';
        }
      };

      setFormData({
        vehicleNumber: hire.vehicleNumber || '',
        vehicleType: hire.type || '',
        driverName: hire.driver || '',
        driverPhone: hire.driverPhone || '',
        hireDate: normalizeDate(hire.hireDate),
        hireCost: hire.hireCost ?? '',
        pickupLocation: hire.pickupLocation || '',
        pickupLat: hire.pickupLat ?? null,
        pickupLng: hire.pickupLng ?? null,
        dropLocation: hire.dropLocation || '',
        dropLat: hire.dropLat ?? null,
        dropLng: hire.dropLng ?? null,
      });
      setErrors({});
      setSaveError('');
    } else {
      // No hire → fresh "create" form
      setFormData({
        vehicleNumber: '',
        vehicleType: '',
        driverName: '',
        driverPhone: '',
        hireDate: '',
        hireCost: '',
        pickupLocation: '',
        pickupLat: null,
        pickupLng: null,
        dropLocation: '',
        dropLat: null,
        dropLng: null,
      });
      setErrors({});
      setSaveError('');
    }
  }, [isOpen, hire]);

  if (!isOpen) return null;

  // LocationAutocomplete Component (same pattern as TripForm)
  const LocationAutocomplete = ({ value, onChange, placeholder, inputRef, className = '' }) => {
    const [inputValue, setInputValue] = useState(value || '');
    const autocompleteRef = useRef(null);

    useEffect(() => {
      setInputValue(value || '');
    }, [value]);

    if (!isLoaded) {
      return (
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${className}`}
        />
      );
    }

    return (
      <Autocomplete
        onLoad={(auto) => {
          autocompleteRef.current = auto;
          if (inputRef) inputRef.current = auto;
        }}
        onPlaceChanged={() => {
          if (!autocompleteRef.current) return;

          const place = autocompleteRef.current.getPlace();
          if (!place?.geometry?.location) return;

          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          const placeName = place?.name || '';
          const formattedAddress = place?.formatted_address || '';

          let fullLocation = '';
          if (placeName && formattedAddress) {
            fullLocation = formattedAddress
              .toLowerCase()
              .includes(placeName.toLowerCase())
              ? formattedAddress
              : `${placeName}, ${formattedAddress}`;
          } else {
            fullLocation = placeName || formattedAddress;
          }

          setInputValue(fullLocation);
          onChange({ address: fullLocation, lat, lng });
        }}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-9 pr-3 py-2 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${className}`}
        />
      </Autocomplete>
    );
  };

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
                <h2 className="text-lg font-bold text-white">
                  {hire ? 'Edit Hire Vehicle' : 'Hire Vehicle'}
                </h2>
                <p className="text-xs text-white/80">Add hired vehicle details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isSaving}
              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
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
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.vehicleNumber ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                />
              </div>
              {errors.vehicleNumber && <p className="text-xs text-red-500 mt-0.5">{errors.vehicleNumber}</p>}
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
                className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.vehicleType ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}`}
              >
                <option value="">Select Vehicle Type</option>
                {vehicleTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              {errors.vehicleType && <p className="text-xs text-red-500 mt-0.5">{errors.vehicleType}</p>}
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
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.driverName ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                />
              </div>
              {errors.driverName && <p className="text-xs text-red-500 mt-0.5">{errors.driverName}</p>}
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
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.driverPhone ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                />
              </div>
              {errors.driverPhone && <p className="text-xs text-red-500 mt-0.5">{errors.driverPhone}</p>}
            </div>

            {/* Hire Date & Cost */}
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
                    className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.hireDate ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                  />
                </div>
                {errors.hireDate && <p className="text-xs text-red-500 mt-0.5">{errors.hireDate}</p>}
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
                    className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.hireCost ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                  />
                </div>
                {errors.hireCost && <p className="text-xs text-red-500 mt-0.5">{errors.hireCost}</p>}
              </div>
            </div>

            {/* Pickup & Drop Location */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Pickup Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 z-10 pointer-events-none" />
                  <LocationAutocomplete
                    value={formData.pickupLocation}
                    placeholder="e.g., Chennai"
                    onChange={(val) =>
                      setFormData((prev) => ({
                        ...prev,
                        pickupLocation: val.address,
                        pickupLat: val.lat,
                        pickupLng: val.lng,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Drop Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 z-10 pointer-events-none" />
                  <LocationAutocomplete
                    value={formData.dropLocation}
                    placeholder="e.g., Bangalore"
                    onChange={(val) =>
                      setFormData((prev) => ({
                        ...prev,
                        dropLocation: val.address,
                        dropLat: val.lat,
                        dropLng: val.lng,
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Inline API error */}
          {saveError && (
            <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-700 dark:text-red-300">{saveError}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity font-medium text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Truck className="h-4 w-4" />
                  {hire ? 'Update' : 'Hire Vehicle'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HireVehiclePopup;