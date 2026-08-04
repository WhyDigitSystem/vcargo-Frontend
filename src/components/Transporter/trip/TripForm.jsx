// TripForm.jsx
import { Autocomplete } from "@react-google-maps/api";
import {
  Calendar,
  Car,
  Hash,
  IndianRupee,
  MapPin,
  Navigation,
  Package,
  Plus,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import driverAPI from "../../../api/TdriverAPI";
import vehicleAPI from "../../../api/TvehicleAPI";
import { useGoogleMaps } from "../../../hooks/useGoogleMaps";
import { customerAPI } from "../../../api/customerAPI";
import RouteSelection from "./RouteSelection"; // Import the new component

export const TripForm = ({ trip = null, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    customer: "",
    vehicleId: "",
    driverId: "",
    source: "",
    sourceLat: null,
    sourceLng: null,
    destination: "",
    destinationLat: null,
    destinationLng: null,
    distance: "",
    estimatedDuration: "",
    startDate: new Date().toISOString().split("T")[0],
    startTime: "08:00",
    endDate: "",
    endTime: "",
    status: "scheduled",
    tripType: "freight",
    goodsType: "",
    goodsWeight: "",
    goodsValue: "",
    tripCost: "",
    revenue: "",
    profit: "",
    fuelCost: "",
    tollCharges: "",
    otherExpenses: "",
    notes: "",
    waypoints: [],
    documents: [],
    selectedRouteId: null,
    routeDescription: "",
    routeOptions: [],
  });

  const [errors, setErrors] = useState({});
  const [newWaypoint, setNewWaypoint] = useState(null);
  const [newDocument, setNewDocument] = useState({ name: "", type: "pdf" });
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [routeCalculated, setRouteCalculated] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const orgId = user.orgId;

  const sourceRef = useRef(null);
  const destinationRef = useRef(null);

  const { isLoaded } = useGoogleMaps();

  // Auto-calculate profit
  useEffect(() => {
    const tripCost = parseFloat(formData.tripCost) || 0;
    const revenue = parseFloat(formData.revenue) || 0;
    const fuelCost = parseFloat(formData.fuelCost) || 0;
    const tollCharges = parseFloat(formData.tollCharges) || 0;
    const otherExpenses = parseFloat(formData.otherExpenses) || 0;
    const profit = revenue - (tripCost + fuelCost + tollCharges + otherExpenses);

    setFormData((prev) => ({
      ...prev,
      profit: profit.toFixed(2),
    }));
  }, [
    formData.tripCost,
    formData.revenue,
    formData.fuelCost,
    formData.tollCharges,
    formData.otherExpenses,
  ]);

  // Calculate end date/time
  useEffect(() => {
    if (!formData.startDate || !formData.startTime || !formData.estimatedDuration) return;

    const result = calculateEndDateTime(
      formData.startDate,
      formData.startTime,
      formData.estimatedDuration,
    );

    if (!result) return;

    setFormData((prev) => ({
      ...prev,
      endDate: result.endDate,
      endTime: `${result.endTime.hour}:${result.endTime.minute}`,
    }));
  }, [formData.startDate, formData.startTime, formData.estimatedDuration]);

  // Load data on mount
  useEffect(() => {
    loadDrivers();
    loadVehicles();
    loadCustomers();
  }, []);

  // Populate form if editing
  useEffect(() => {
    if (trip) {
      setFormData({
        customer: typeof trip.customer === "object" ? trip.customer.id : trip.customer ?? "",
        vehicleId: trip.vehicleId || "",
        driverId: trip.driverId || "",
        source: trip.source || "",
        sourceLat: trip.sourceLat ?? null,
        sourceLng: trip.sourceLng ?? null,
        destination: trip.destination || "",
        destinationLat: trip.destinationLat ?? null,
        destinationLng: trip.destinationLng ?? null,
        distance: trip.distance || "",
        estimatedDuration: trip.estimatedDuration || "",
        startDate: trip.startDate || new Date().toISOString().split("T")[0],
        startTime: trip.startTime || "",
        endDate: trip.endDate || "",
        endTime: trip.endTime || "",
        status: trip.status || "",
        tripType: trip.tripType || "",
        goodsType: trip.goodsType || "",
        goodsWeight: trip.goodsWeight || "",
        goodsValue: trip.goodsValue || "",
        tripCost: trip.tripCost || "",
        revenue: trip.revenue || "",
        profit: trip.profit || "",
        fuelCost: trip.fuelCost || "",
        tollCharges: trip.tollCharges || "",
        otherExpenses: trip.otherExpenses || "",
        notes: trip.notes || "",
        waypoints: trip.waypoints || [],
        documents: trip.documents || [],
        selectedRouteId: trip.selectedRouteId || null,
        routeDescription: trip.routeDescription || "",
        routeOptions: trip.routeOptions || [],
      });
    }
  }, [trip]);

  // Load functions
  const loadDrivers = async () => {
    try {
      const response = await driverAPI.getDrivers(orgId);
      const activeDrivers = response.drivers.filter(
        (d) => d.status === "Active" || d.isActive === true,
      );
      setDrivers(activeDrivers);
    } catch (error) {
      console.error("Error loading drivers:", error);
    }
  };

  const loadVehicles = async () => {
    try {
      const response = await vehicleAPI.getVehicles(orgId);
      const activeVehicles = response.vehicles.filter(
        (v) => v.status === "active" && v.cancel !== true,
      );
      setVehicles(activeVehicles);
    } catch (error) {
      console.error("Error loading vehicles:", error);
    }
  };

  const loadCustomers = async () => {
    try {
      const response = await customerAPI.getAllCustomersList({ orgId });
      const activeCustomers = response?.paramObjectsMap?.customerVO || [];
      setCustomers(activeCustomers);
    } catch (error) {
      console.error("Error loading customers:", error);
    }
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.customer) newErrors.customer = "Customer is required";
    if (!formData.vehicleId) newErrors.vehicleId = "Vehicle is required";
    if (!formData.driverId) newErrors.driverId = "Driver is required";
    if (!formData.source) newErrors.source = "Source is required";
    if (!formData.destination) newErrors.destination = "Destination is required";
    if (!formData.distance || parseFloat(formData.distance) <= 0)
      newErrors.distance = "Valid distance is required";
    if (!formData.estimatedDuration)
      newErrors.estimatedDuration = "Estimated duration is required";
    if (!formData.startDate) newErrors.startDate = "Start date is required";
    if (!formData.startTime) newErrors.startTime = "Start time is required";
    if (!formData.selectedRouteId && formData.selectedRouteId !== 0)
      newErrors.route = "Please select a route";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const tripDataToSave = {
      ...formData,
      distance: parseFloat(formData.distance) || 0,
      goodsWeight: parseFloat(formData.goodsWeight) || 0,
      goodsValue: parseFloat(formData.goodsValue) || 0,
      tripCost: parseFloat(formData.tripCost) || 0,
      revenue: parseFloat(formData.revenue) || 0,
      profit: parseFloat(formData.profit) || 0,
      fuelCost: parseFloat(formData.fuelCost) || 0,
      tollCharges: parseFloat(formData.tollCharges) || 0,
      otherExpenses: parseFloat(formData.otherExpenses) || 0,
      customerName: customers.find((c) => c.id === formData.customer)?.customerName || "",
      vehicleName: vehicles.find((v) => v.id === formData.vehicleId)?.registrationNumber || "",
      driverName: drivers.find((d) => d.id === formData.driverId)?.name || "",
      waypoints: formData.waypoints.map((wp, index) => ({
        location: wp.location,
        sequenceNo: index + 1,
      })),
      documents: formData.documents || [],
      // Include route selection data
      selectedRouteId: formData.selectedRouteId,
      routeDescription: formData.routeDescription,
    };

    console.log("Trip data to save:", tripDataToSave);
    onSave(tripDataToSave);
  };

  // Helper functions
  const parseEstimatedDurationToMinutes = (duration = "") => {
    if (!duration) return 0;

    let totalMinutes = 0;
    const lower = duration.toLowerCase();

    const hourMatch = lower.match(/(\d+)\s*hour/);
    const minuteMatch = lower.match(/(\d+)\s*(min|minute)/);

    if (hourMatch) totalMinutes += parseInt(hourMatch[1], 10) * 60;
    if (minuteMatch) totalMinutes += parseInt(minuteMatch[1], 10);

    return totalMinutes;
  };

  const calculateEndDateTime = (startDate, startTime, estimatedDuration) => {
    if (!startDate || !startTime || !estimatedDuration) return null;

    const totalMinutes = parseEstimatedDurationToMinutes(estimatedDuration);

    const start = new Date(`${startDate}T${startTime}:00`);
    const end = new Date(start.getTime() + totalMinutes * 60 * 1000);

    return {
      endDate: end.toISOString().split("T")[0],
      endTime: {
        hour: String(end.getHours()).padStart(2, "0"),
        minute: String(end.getMinutes()).padStart(2, "0"),
        second: "00",
        nano: 0,
      },
    };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const addWaypoint = () => {
    if (!newWaypoint?.address) return;

    setFormData(prev => ({
      ...prev,
      waypoints: [
        ...prev.waypoints,
        {
          location: newWaypoint.address,
          lat: newWaypoint.lat,
          lng: newWaypoint.lng
        }
      ]
    }));

    setNewWaypoint(null);
  };

  const removeWaypoint = (index) => {
    setFormData((prev) => ({
      ...prev,
      waypoints: prev.waypoints.filter((_, i) => i !== index),
    }));
  };

  const addDocument = () => {
    if (newDocument.name.trim()) {
      setFormData((prev) => ({
        ...prev,
        documents: [
          ...prev.documents,
          {
            ...newDocument,
            url: "#",
          },
        ],
      }));
      setNewDocument({ name: "", type: "pdf" });
    }
  };

  const removeDocument = (index) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
    }));
  };

  // Handle route calculation completion
  const handleRouteCalculated = (routeOptions) => {
    setRouteCalculated(true);
    setFormData(prev => ({
      ...prev,
      routeOptions: routeOptions,
    }));
  };

  // Constants
  const tripTypeOptions = [
    { id: "freight", name: "Freight", icon: "🚚" },
    { id: "passenger", name: "Passenger", icon: "👥" },
    { id: "return", name: "Return", icon: "↩️" },
    { id: "local", name: "Local", icon: "🏙️" },
    { id: "long_haul", name: "Long Haul", icon: "🛣️" },
  ];

  const goodsTypeOptions = [
    "Electronics",
    "Textiles",
    "Auto Parts",
    "FMCG",
    "Chemicals",
    "Construction Material",
    "Agriculture",
    "Pharmaceuticals",
    "Other",
  ];

  // LocationAutocomplete Component
  const LocationAutocomplete = ({
    value,
    onChange,
    placeholder,
    inputRef,
    className = "",
    onKeyPress,
  }) => {
    const [inputValue, setInputValue] = useState(value || "");
    const autocompleteRef = useRef(null);

    useEffect(() => {
      setInputValue(value || "");
    }, [value]);

    if (!isLoaded) {
      return (
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={onKeyPress}
          placeholder={placeholder}
          className={`w-full px-3 py-2 rounded-lg
            bg-white dark:bg-gray-800
            text-gray-900 dark:text-gray-100 text-sm
            border border-gray-300 dark:border-gray-700
            focus:outline-none focus:ring-2 focus:ring-blue-500
            ${className}`}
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

          const placeName = place?.name || "";
          const formattedAddress = place?.formatted_address || "";

          let fullLocation = "";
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

          onChange({
            address: fullLocation,
            lat,
            lng,
          });
        }}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={onKeyPress}
          placeholder={placeholder}
          className={`w-full px-3 py-2 rounded-lg text-sm
            bg-white dark:bg-gray-800
            text-gray-900 dark:text-gray-100
            border border-gray-300 dark:border-gray-700
            focus:outline-none focus:ring-2 focus:ring-blue-500
            ${className}`}
        />
      </Autocomplete>
    );
  };

  // Legacy route calculation (kept for backward compatibility)
  const calculateRouteDetails = async () => {
    if (!isLoaded || !formData.source || !formData.destination) return;

    const directionsService = new window.google.maps.DirectionsService();

    const waypoints = formData.waypoints.map((w) => ({
      location: w.location,
      stopover: true,
    }));

    try {
      const result = await directionsService.route({
        origin: formData.source,
        destination: formData.destination,
        waypoints,
        travelMode: window.google.maps.TravelMode.DRIVING,
      });

      const legs = result.routes[0].legs;

      let totalDistanceMeters = 0;
      let totalDurationSeconds = 0;

      legs.forEach((leg) => {
        totalDistanceMeters += leg.distance.value;
        totalDurationSeconds += leg.duration.value;
      });

      const totalDistanceKm = Math.round(totalDistanceMeters / 1000);

      const hours = Math.floor(totalDurationSeconds / 3600);
      const minutes = Math.round((totalDurationSeconds % 3600) / 60);

      const formattedDuration =
        hours > 0 ? `${hours} hours ${minutes} mins` : `${minutes} mins`;

      setFormData((prev) => ({
        ...prev,
        distance: totalDistanceKm,
        estimatedDuration: formattedDuration,
      }));
    } catch (err) {
      console.error("Route calculation failed:", err);
    }
  };

  return (
    <div className="relative w-full max-w-6xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-2 pl-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
              <Navigation className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {trip ? "Edit Trip" : "Create New Trip"}
              </h2>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-white" />
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="pl-6 pr-2 pt-2 pb-4">
        <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
          {/* Basic Information */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Customer */}
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Car className="h-4 w-4" />
                  Customer
                </h3>
                <select
                  name="customer"
                  value={formData.customer}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border ${
                    errors.customer 
                      ? "border-red-500" 
                      : "border-gray-300 dark:border-gray-700"
                  } dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                >
                  <option value="">Select Customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.customerName}
                    </option>
                  ))}
                </select>
                {errors.customer && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.customer}</p>
                )}
              </div>

              {/* Vehicle */}
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Car className="h-4 w-4" />
                  Vehicle
                </h3>
                <select
                  name="vehicleId"
                  value={formData.vehicleId}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border ${
                    errors.vehicleId 
                      ? "border-red-500" 
                      : "border-gray-300 dark:border-gray-700"
                  } dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                >
                  <option value="">Select Vehicle</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleNumber} - {v.year} {v.model}
                    </option>
                  ))}
                </select>
                {errors.vehicleId && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.vehicleId}</p>
                )}
              </div>

              {/* Driver */}
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  Driver
                </h3>
                <select
                  name="driverId"
                  value={formData.driverId}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border ${
                    errors.driverId 
                      ? "border-red-500" 
                      : "border-gray-300 dark:border-gray-700"
                  } dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                >
                  <option value="">Select Driver</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} - {d.licenseNumber}
                    </option>
                  ))}
                </select>
                {errors.driverId && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.driverId}</p>
                )}
              </div>
            </div>

            {/* Trip Type */}
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Navigation className="h-4 w-4" />
                Trip Type
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                {tripTypeOptions.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, tripType: type.id }))
                    }
                    className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center dark:text-gray-300 transition-all text-sm
                      ${formData.tripType === type.id
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-400"
                      }`}
                  >
                    <span className="text-base mb-0.5">{type.icon}</span>
                    <span className="text-xs font-medium">{type.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Route Details */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              Route Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Source *
                </label>
                <LocationAutocomplete
                  inputRef={sourceRef}
                  value={formData.source}
                  placeholder="e.g., Mumbai, Maharashtra"
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      source: val.address,
                      sourceLat: val.lat,
                      sourceLng: val.lng,
                    }))
                  }
                  className={`${errors.source
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-700"
                    }`}
                />
                {errors.source && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.source}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Destination *
                </label>
                <LocationAutocomplete
                  inputRef={destinationRef}
                  value={formData.destination}
                  placeholder="e.g., Pune, Maharashtra"
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      destination: val.address,
                      destinationLat: val.lat,
                      destinationLng: val.lng,
                    }))
                  }
                  className={`${errors.destination
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-700"
                    }`}
                />
                {errors.destination && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.destination}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Distance (km) *
                </label>
                <input
                  type="number"
                  name="distance"
                  value={formData.distance}
                  onChange={handleChange}
                  step="0.1"
                  min="0"
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.distance
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-700"
                    }`}
                  placeholder="150"
                />
                {errors.distance && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.distance}</p>
                )}
              </div>
            </div>

            {/* Waypoints */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Waypoints (Optional)
                </label>
                <button
                  type="button"
                  onClick={addWaypoint}
                  className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Waypoint
                </button>
              </div>

              <div className="mb-2">
                <LocationAutocomplete
                  value={newWaypoint?.address || ""}
                  placeholder="Search waypoint..."
                  onChange={setNewWaypoint}
                />
              </div>

              {formData.waypoints.length > 0 && (
                <div className="space-y-1.5">
                  {formData.waypoints.map((waypoint, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-sm"
                    >
                      <div className="flex items-center gap-1.5">
                        <Hash className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-gray-900 dark:text-white">
                          {waypoint.location}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeWaypoint(index)}
                        className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Route Selection Component */}
            <RouteSelection
              formData={formData}
              setFormData={setFormData}
              isLoaded={isLoaded}
              onRouteCalculated={handleRouteCalculated}
              sourceRef={sourceRef}
              destinationRef={destinationRef}
              LocationAutocomplete={LocationAutocomplete}
              addWaypoint={addWaypoint}
              removeWaypoint={removeWaypoint}
              newWaypoint={newWaypoint}
              setNewWaypoint={setNewWaypoint}
              handleChange={handleChange}
              errors={errors}
            />
            {errors.route && (
              <p className="text-xs text-red-500 mt-0.5">{errors.route}</p>
            )}
          </div>

          {/* Schedule */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Schedule
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.startDate
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-700"
                    }`}
                />
                {errors.startDate && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.startDate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Time *
                </label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.startTime
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-700"
                    }`}
                />
                {errors.startTime && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.startTime}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Estimated Duration *
                </label>
                <input
                  type="text"
                  name="estimatedDuration"
                  value={formData.estimatedDuration}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.estimatedDuration
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-700"
                    }`}
                  placeholder="e.g., 3h 30m"
                />
                {errors.estimatedDuration && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.estimatedDuration}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Goods Information */}
          {formData.tripType === "freight" && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Package className="h-4 w-4" />
                Goods Information
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Goods Type
                  </label>
                  <select
                    name="goodsType"
                    value={formData.goodsType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Goods Type</option>
                    {goodsTypeOptions.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Weight (tons)
                  </label>
                  <input
                    type="number"
                    name="goodsWeight"
                    value={formData.goodsWeight}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="2.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Goods Value (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                    <input
                      type="number"
                      name="goodsValue"
                      value={formData.goodsValue}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="500000"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Financial Details */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
              <IndianRupee className="h-4 w-4" />
              Financial Details
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Revenue (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="number"
                    name="revenue"
                    value={formData.revenue}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="35000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Trip Cost (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="number"
                    name="tripCost"
                    value={formData.tripCost}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="25000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Fuel Cost (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="number"
                    name="fuelCost"
                    value={formData.fuelCost}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="5000"
                  />
                </div>
              </div>
            </div>

            {/* Expense Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Toll Charges (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="number"
                    name="tollCharges"
                    value={formData.tollCharges}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="1500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Other Expenses (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="number"
                    name="otherExpenses"
                    value={formData.otherExpenses}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="2000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Profit (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="number"
                    name="profit"
                    disabled
                    value={formData.profit}
                    readOnly
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Additional notes, special instructions, or requirements..."
            />
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 mt-3 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity font-medium text-sm"
          >
            <Save className="h-4 w-4" />
            {trip ? "Update" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
};