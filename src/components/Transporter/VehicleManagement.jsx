// VehicleManagement.jsx
import {
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit,
  Fuel,
  MapPin,
  Plus,
  Search,
  TruckIcon,
  Upload,
  Wrench,
  XCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import driverAPI from "../../api/TdriverAPI";
import vehicleAPI from "../../api/TvehicleAPI";
import vehicleSampleUpload from "../../assets/sampleTvehicleExcel.xlsx";
import HireVehiclePopup from "./HireVehiclePopup";

/* ----------------------------------------------------------------
   Icon shims (Car, User, Info, File, FileText, Eye, Trash2, Save, X)
   — unchanged from your file
-----------------------------------------------------------------*/
const Car = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 20l-5.447-2.724A1 1 0 013 16.382V7.618a1 1 0 011.447-.894L9 10m0 10v-6m0 6h6m-6 0h6m6 0v-6m0 6h-6m6 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const User = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);
const Info = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const File = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);
const FileText = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);
const Eye = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const Trash2 = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);
const Save = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
  </svg>
);
const X = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const VehicleForm = ({ vehicle, onSave, onCancel, isOpen }) => {
  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState({
    vehicleNumber: "",
    type: "Container Truck",
    model: "",
    capacity: "",
    status: "ACTIVE",
    insuranceExpiry: "",
    fitnessExpiry: "",
    lastService: "",
    nextService: "",
    pucExpiry: "",
    driverId: "",
    driverName: "",
    driverPhone: "",
    currentLocation: "",
    fuelEfficiency: "",
    year: new Date().getFullYear(),
    chassisNumber: "",
    engineNumber: "",
    permitType: "National",
    registrationType: "",
    ownerName: "Self",
    maintenanceRequired: false,
  });
  const [previewFile, setPreviewFile] = useState(null);

  const userId = JSON.parse(localStorage.getItem("user"))?.usersId || "";

  const { user } = useSelector((state) => state.auth);
  const orgId = user.orgId;

  // New state for file uploads
  const [files, setFiles] = useState({
    rc: [],
    insurance: [],
    fitness: [],
    permit: [],
    puc: [],
    other: [],
  });

  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [drivers, setDrivers] = useState([]);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    console.log("Current formData status:", formData.status);
  }, [formData.status]);




  useEffect(() => {
    console.log("Vechicle", vehicle);

    if (vehicle) {
      // Check if vehicle is nested in tvehiclesVO.data
      let vehicleData = vehicle;

      if (
        vehicle.tvehiclesVO &&
        vehicle.tvehiclesVO.data &&
        vehicle.tvehiclesVO.data.length > 0
      ) {
        // If vehicle comes from API response with tvehiclesVO structure
        vehicleData = vehicle.tvehiclesVO.data[0];
      }

      console.log("Vehicle data for form:", vehicleData);
      console.log("Original status from API:", vehicleData.active);
      console.log("PUC Expiry from API:", vehicleData.pucExpiry);

      // Map the status from API to form format
      const apiStatus = vehicleData.status || vehicleData.active || "";
      let formStatus = "ACTIVE"; // default

      if (apiStatus) {
        // Convert from any case to uppercase for the select field
        formStatus = apiStatus.toUpperCase();
      }

      console.log("Mapped form status:", formStatus);

      const formatDate = (date) => {
        if (!date) return "";

        // Check if already in YYYY-MM-DD format
        if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return date;
        }

        try {
          const d = new Date(date);
          if (isNaN(d.getTime())) return "";
          return d.toISOString().split("T")[0];
        } catch (e) {
          console.error("Error formatting date:", date, e);
          return "";
        }
      };

      // Debug: Log the pucExpiry value
      console.log("fitnessExpiry Expiry raw value:", vehicleData.fitnessExpiry);
      console.log("PUC Expiry raw value:", vehicleData.pucExpiry);
      console.log("PUC Expiry formatted:", formatDate(vehicleData.pucExpiry));

      setFormData({
        vehicleNumber: vehicleData.vehicleNumber || "",
        type: vehicleData.type || "Container Truck",
        model: vehicleData.model || "",
        capacity: vehicleData.capacity || "",
        status: formStatus,
        insuranceExpiry: vehicleData.insuranceExpiry,
        fitnessExpiry: vehicleData.fitnessExpiry,
        lastService: vehicleData.lastService,
        nextService: vehicleData.nextService,
        pucExpiry: formatDate(vehicleData.pucExpiry), // This should now work
        driverId: vehicleData.driverId || "",
        driverName: vehicleData.driver || "",
        driverPhone: vehicleData.driverPhone || "",
        currentLocation: vehicleData.currentLocation || "",
        fuelEfficiency: vehicleData.fuelEfficiency || "",
        year: vehicleData.year || new Date().getFullYear(),
        chassisNumber: vehicleData.chassisNumber || "",
        engineNumber: vehicleData.engineNumber || "",
        permitType: vehicleData.permitType || "National",
        registrationType: vehicleData.registrationType || "",
        ownerName: vehicleData.ownerName || "Self",
        maintenanceRequired: vehicleData.maintenanceRequired || false,
      });

      // If vehicle has existing files, load them
      if (vehicleData.documents && vehicleData.documents.length > 0) {
        // Transform API documents to your files structure
        const transformedFiles = {
          rc: [],
          insurance: [],
          fitness: [],
          permit: [],
          puc: [],
          other: [],
        };

        // Map documentType from API to your file type keys
        const documentTypeMapping = {
          RC: "rc",
          INSURANCE: "insurance",
          FC: "fitness",
          PERMIT: "permit",
          PUC: "puc",
          OTHER: "other",
        };

        // Check if documents are in vehicleData.documents or vehicleData.documentObjects
        const docs = vehicleData.documentObjects || vehicleData.documents || [];

        docs.forEach((doc) => {
          const fileType = documentTypeMapping[doc.documentType];
          if (fileType) {
            transformedFiles[fileType].push({
              id: doc.id,
              name: doc.fileName,
              type: doc.fileType,
              size: doc.fileSize,
              url: `${import.meta.env.VITE_API_URL || ""}${doc.filePath || ""}`,
              uploadedAt: doc.uploadedOn,
            });
          }
        });

        console.log("Transformed files:", transformedFiles);
        setFiles(transformedFiles);
      } else {
        // Reset files if no documents
        console.log("No documents found, resetting files");
        setFiles({
          rc: [],
          insurance: [],
          fitness: [],
          permit: [],
          puc: [],
          other: [],
        });
      }
    } else {
      // Reset form for new vehicle
      console.log("Resetting form for new vehicle");
      setFormData({
        vehicleNumber: "",
        type: "Container Truck",
        model: "",
        capacity: "",
        status: "ACTIVE",
        insuranceExpiry: "",
        fitnessExpiry: "",
        lastService: "",
        nextService: "",
        pucExpiry: "",
        driverId: "",
        driverName: "",
        driverPhone: "",
        currentLocation: "",
        fuelEfficiency: "",
        year: new Date().getFullYear(),
        chassisNumber: "",
        engineNumber: "",
        permitType: "National",
        registrationType: "",
        ownerName: "Self",
        maintenanceRequired: false,
      });
      setFiles({
        rc: [],
        insurance: [],
        fitness: [],
        permit: [],
        puc: [],
        other: [],
      });
    }
  }, [vehicle, isOpen]);

  useEffect(() => {
    if (vehicle && vehicle.driver && drivers.length) {
      const matchedDriver = drivers.find(
        (d) => d.name === vehicle.driver
      );

      if (matchedDriver) {
        setFormData((prev) => ({
          ...prev,
          driverId: matchedDriver.id,
          driverName: matchedDriver.name,
          driverPhone: matchedDriver.phone,
        }));
      }
    }
  }, [vehicle, drivers]);

  const validateForm = () => {
    const newErrors = {};

    // Vehicle Number
    const vehicleNumberError = validateVehicleNumber(formData.vehicleNumber);
    if (vehicleNumberError) newErrors.vehicleNumber = vehicleNumberError;

    // Model
    if (!formData.model.trim()) {
      newErrors.model = "Model is required";
    }

    // Capacity
    if (!formData.capacity.trim()) {
      newErrors.capacity = "Capacity is required";
    }

    // Insurance Expiry
    if (!formData.insuranceExpiry) {
      newErrors.insuranceExpiry = "Insurance expiry date is required";
    }

    // Fitness Expiry
    if (!formData.fitnessExpiry) {
      newErrors.fitnessExpiry = "Fitness expiry date is required";
    }

    // Status
    if (!formData.status) {
      newErrors.status = "Vehicle status is required";
    }

    // 🔴 DOCUMENT VALIDATION
    if (files.rc.length === 0) {
      newErrors.rc = "RC document is required";
    }

    if (files.insurance.length === 0) {
      newErrors.insurance = "Insurance document is required";
    }

    if (files.fitness.length === 0) {
      newErrors.fitness = "Fitness certificate is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileUpload = async (fileType, file) => {
    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      alert("Please upload only JPG, PNG, or PDF files");
      return;
    }

    if (file.size > maxSize) {
      alert("File size should be less than 5MB");
      return;
    }

    setUploading(true);

    try {
      const newFile = {
        id: Date.now(), // Temporary ID for new files
        name: file.name,
        type: file.type,
        size: file.size,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString(),
        originalFile: file, // Store original File object for upload
        isNew: true, // Flag to identify new files
      };

      setFiles((prev) => ({
        ...prev,
        [fileType]: [...prev[fileType], newFile],
      }));
    } catch (error) {
      alert("Error uploading file. Please try again.");
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  const loadDrivers = async () => {
    try {
      const response = await driverAPI.getDrivers(orgId);

      const normalizedDrivers = response.drivers.map((d) => ({
        ...d,
        active: d.status?.toLowerCase() === "active",
      }));

      setDrivers(normalizedDrivers);
    } catch (error) {
      console.error("Error loading drivers:", error);
    }
  };

  const fetchFileAsBlob = async (url) => {
    const response = await fetch(url);
    return await response.blob();
  };

  const handleFileChange = (fileType, event) => {
    const selectedFiles = Array.from(event.target.files);
    selectedFiles.forEach((file) => {
      handleFileUpload(fileType, file);
    });
    event.target.value = ""; // Reset file input
  };

  const removeFile = (fileType, fileId) => {
    setFiles((prev) => ({
      ...prev,
      [fileType]: prev[fileType].filter((file) => file.id !== fileId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }
    setSaving(true);
    try {
      // Prepare the vehicle data object with correct date formatting
      const formatDateForAPI = (dateString) => {
        if (!dateString) return null;
        try {
          const date = new Date(dateString);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");
          return `${year}-${month}-${day}`;
        } catch (e) {
          return null;
        }
      };

      const vehicleData = {
        vehicleNumber: formData.vehicleNumber,
        type: formData.type,
        model: formData.model,
        capacity: formData.capacity,
        active: formData.status,
        insuranceExpiry: formatDateForAPI(formData.insuranceExpiry),
        fitnessExpiry: formatDateForAPI(formData.fitnessExpiry),
        lastService: formatDateForAPI(formData.lastService),
        nextService: formatDateForAPI(formData.nextService),
        pucExpiry: formatDateForAPI(formData.pucExpiry), // Make sure this is included
        driverId: formData.driverId,
        driver: formData.driverName,
        driverPhone: formData.driverPhone || "",
        currentLocation: formData.currentLocation || "",
        fuelEfficiency: formData.fuelEfficiency || "",
        maintenanceRequired: formData.maintenanceRequired || false,
        year: parseInt(formData.year) || new Date().getFullYear(),
        chassisNumber: formData.chassisNumber || "",
        engineNumber: formData.engineNumber || "",
        permitType: formData.permitType || "National",
        registrationType: formData.registrationType || "",
        ownerName: formData.ownerName || "Self",
        userId: userId,
        orgId: orgId,
        branchCode: "CHE001",
        branchName: "Chennai",
        createdBy: "Admin",
      };

      // Add ID if editing
      if (vehicle?.id) {
        vehicleData.id = vehicle.id;
      }

      // Create FormData
      const formDataToSend = new FormData();

      // Add vehicle data as tvehicleDTO binary blob
      const vehicleDataJSON = JSON.stringify(vehicleData);
      const vehicleDataBlob = new Blob([vehicleDataJSON], {
        type: "application/json",
      });

      formDataToSend.append(
        "tvehicleDTO",
        vehicleDataBlob,
        "tvehicleDTO.json"
      );

      // Add files according to API parameter names
      const apiFileMappings = {
        rc: "RC",
        insurance: "INSURANCE",
        fitness: "FC",
        permit: "PERMIT",
        puc: "PUC",
        other: "OTHER",
      };

      // Append each file to the correct API parameter
      for (const fileType of Object.keys(files)) {
        const apiParamName = apiFileMappings[fileType];
        if (!apiParamName || !files[fileType]?.length) continue;

        for (const file of files[fileType]) {
          if (file.originalFile) {
            // ✅ NEW file
            formDataToSend.append(apiParamName, file.originalFile, file.name);
          } else if (file.url) {
            const blob = await fetchFileAsBlob(file.url);
            formDataToSend.append(apiParamName, blob, file.name);
          }
        }
      }

      // Log the vehicle data being sent
      console.log("Sending vehicle data:", vehicleData);
      console.log("PUC Expiry being sent:", vehicleData.pucExpiry);

      await onSave(formDataToSend);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Helper function to format vehicle number as user types
  const formatVehicleNumber = (input) => {
    // Allow only letters, numbers and dash
    return input
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "");
  };

  // Helper function to validate and finalize format on blur
  const formatAndValidateVehicleNumber = (input) => {
    const cleaned = input.replace(/[^A-Z0-9]/gi, "").toUpperCase();

    const match = cleaned.match(
      /^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{4})([A-Z]?)$/
    );

    if (!match) return input; // let validation handle error

    return [match[1], match[2], match[3], match[4], match[5]]
      .filter(Boolean)
      .join("-");
  };

  const vehicleRegex = /^[A-Z]{2}\d{1,2}[A-Z]{1,2}\d{4}$/;

  // Also add a validation function in your existing validation logic:
  const validateVehicleNumber = (value) => {
    if (!value) return "Vehicle number is required";

    const cleaned = value.replace(/-/g, "").toUpperCase();

    const vehicleRegex =
      /^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}[A-Z]?$/;

    if (!vehicleRegex.test(cleaned)) {
      return "Invalid format (e.g. TN-09-Y-8765, TN-09-BH-9876)";
    }

    return null;
  };

  const fileTypes = [
    {
      key: "rc",
      label: "RC Document",
      icon: "📄",
      required: true,
      apiParam: "RC", // Add API parameter name
    },
    {
      key: "insurance",
      label: "Insurance Certificate",
      icon: "🛡️",
      required: true,
      apiParam: "INSURANCE",
    },
    {
      key: "fitness",
      label: "Fitness Certificate",
      icon: "✅",
      required: true,
      apiParam: "FC", // Note: API expects "FC" not "FITNESS"
    },
    {
      key: "permit",
      label: "Permit Documents",
      icon: "📋",
      apiParam: "PERMIT",
    },
    {
      key: "puc",
      label: "PUC Certificate",
      icon: "🌿",
      apiParam: "PUC",
    },
    {
      key: "other",
      label: "Other Documents",
      icon: "📎",
      apiParam: "OTHER",
    },
  ];

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-6xl my-4">
        <div className="flex items-center justify-between p-2 ml-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {vehicle ? "Edit Vehicle" : "Add New Vehicle"}
          </h2>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            disabled={saving}
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-1 px-4">
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === "details"
                ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                }`}
            >
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4" />
                Vehicle Details
              </div>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("documents")}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === "documents"
                ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
                : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                }`}
            >
              <div className="flex items-center gap-2">
                <File className="h-4 w-4" />
                Documents
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {/* Vehicle Details Tab */}
          {activeTab === "details" && (
            <div className="space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto pr-2">
              {/* Basic Information Section */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Row 1 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Vehicle Number *
                    </label>
                    <input
                      type="text"
                      value={formData.vehicleNumber}
                      onChange={(e) =>
                        handleChange("vehicleNumber", formatVehicleNumber(e.target.value))
                      }
                      onBlur={(e) =>
                        handleChange(
                          "vehicleNumber",
                          formatAndValidateVehicleNumber(e.target.value)
                        )
                      }
                      placeholder="TN09AB1234"
                      maxLength={15}
                      className={`w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        }`}
                      disabled={saving}
                    />
                    {errors.vehicleNumber && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.vehicleNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Vehicle Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => handleChange("type", e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    >
                      <option value="CONTAINER_TRUCK">Container Truck</option>
                      <option value="OPEN_TRUCK">Open Truck</option>
                      <option value="TRAILER">Trailer</option>
                      <option value="FLATBED">Flatbed Truck</option>
                      <option value="TANKER">Tanker</option>
                      <option value="TIPPER">Tipper</option>
                      <option value="REEFER">Reefer (Refrigerated)</option>

                      {/* LCV */}
                      <option value="LCV">LCV</option>
                      <option value="PICKUP">Pickup Truck</option>
                      <option value="MINI_TRUCK">Mini Truck</option>

                      {/* Special */}
                      <option value="CAR_CARRIER">Car Carrier</option>
                      <option value="COURIER_VAN">Courier Van</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Model *
                    </label>
                    <input
                      type="text"
                      value={formData.model}
                      onChange={(e) => {
                        const value = e.target.value
                          .toUpperCase() // force uppercase
                          .replace(/[^A-Z0-9 ]/g, ""); // allow A–Z, 0–9, and SPACE

                        handleChange("model", value);
                      }}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.model ? "border-red-500" : "border-gray-300"
                        }`}
                      placeholder="Tata Prima 5530.S"
                      disabled={saving}
                    />
                    {errors.model && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.model}
                      </p>
                    )}
                  </div>

                  {/* Row 2 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Capacity *
                    </label>
                    <input
                      type="text"
                      value={formData.capacity}
                      onChange={(e) => {
                        const value = e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9 /]/g, "") // allow letters, numbers, space, /
                          .replace(/\s+/g, " "); // collapse extra spaces

                        handleChange("capacity", value);
                      }}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.capacity ? "border-red-500" : "border-gray-300"
                        }`}
                      placeholder="40 FT / 25 Tons"
                      disabled={saving}
                    />
                    {errors.capacity && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.capacity}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Insurance Expiry *
                    </label>
                    <input
                      type="date"
                      value={formData.insuranceExpiry}
                      min={today}
                      onChange={(e) =>
                        handleChange("insuranceExpiry", e.target.value)
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.insuranceExpiry
                        ? "border-red-500"
                        : "border-gray-300"
                        }`}
                      disabled={saving}
                    />
                    {errors.insuranceExpiry && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.insuranceExpiry}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Fitness Expiry *
                    </label>
                    <input
                      type="date"
                      value={formData.fitnessExpiry}
                      min={today}
                      onChange={(e) =>
                        handleChange("fitnessExpiry", e.target.value)
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.fitnessExpiry
                        ? "border-red-500"
                        : "border-gray-300"
                        }`}
                      disabled={saving}
                    />
                    {errors.fitnessExpiry && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.fitnessExpiry}
                      </p>
                    )}
                  </div>

                  {/* Row 3 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Status *
                    </label>
                    <select
                      value={formData.status || ""}
                      onChange={(e) => handleChange("status", e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    >
                      <option value="">Select Status</option>
                      <option value="ACTIVE">Active</option>
                      <option value="MAINTENANCE">Maintenance</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                    {!formData.status && (
                      <p className="text-red-500 text-xs mt-1">
                        Please select a status
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Year
                    </label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) =>
                        handleChange("year", parseInt(e.target.value))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      min="2000"
                      max={new Date().getFullYear() + 1}
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Permit Type
                    </label>
                    <select
                      value={formData.permitType}
                      onChange={(e) =>
                        handleChange("permitType", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    >
                      <option value="National">National</option>
                      <option value="State">State</option>
                      <option value="All India">All India</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Registration Type
                    </label>
                    <select
                      value={formData.registrationType}
                      onChange={(e) =>
                        handleChange("registrationType", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    >
                      <option value="">Select Registration Type</option>
                      <option value="TEMPORARY">Temporary Registration</option>
                      <option value="PRIVATE">Private</option>
                      <option value="COMMERCIAL">Commercial</option>
                      <option value="GOVERNMENT">Government</option>
                      <option value="TOURIST">Tourist Permit</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      PUC Expiry Date
                    </label>
                    <input
                      type="date"
                      value={formData.pucExpiry}
                      onChange={(e) =>
                        handleChange("pucExpiry", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* Driver & Service Information */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Driver & Service Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Driver Name
                    </label>
                    <select
                      value={formData.driverId}
                      onChange={(e) => {
                        const driverId = Number(e.target.value);
                        const selectedDriver = drivers.find((d) => d.id === driverId);

                        handleChange("driverId", driverId);
                        handleChange("driverName", selectedDriver?.name || "");
                        handleChange("driverPhone", selectedDriver?.phone || "");
                      }}
                      disabled={saving}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Select Driver</option>
                      {drivers
                        ?.filter((d) => d.status?.toLowerCase() === "active")
                        ?.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Driver Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.driverPhone}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      placeholder="+91 9876543210"
                      disabled
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Current Station
                    </label>
                    <input
                      type="text"
                      value={formData.currentLocation}
                      onChange={(e) =>
                        handleChange("currentLocation", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Mumbai"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Last Service
                    </label>
                    <input
                      type="date"
                      value={formData.lastService}
                      max={today}
                      onChange={(e) =>
                        handleChange("lastService", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Next Service
                    </label>
                    <input
                      type="date"
                      value={formData.nextService}
                      min={today}
                      onChange={(e) =>
                        handleChange("nextService", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Fuel Efficiency
                    </label>

                    <div className="relative">
                      <input
                        type="text"
                        value={formData.fuelEfficiency}
                        maxLength={4}
                        onChange={(e) => {
                          const value = e.target.value
                            .replace(/[^0-9.]/g, "") // allow digits & dot
                            .replace(/(\..*)\./g, "$1"); // allow only ONE dot

                          handleChange("fuelEfficiency", value);
                        }}
                        className="w-full px-3 py-2 pr-14 text-sm border border-gray-300 dark:border-gray-600 
                 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 
                 dark:bg-gray-700 dark:text-white"
                        placeholder="e.g. 4.2"
                        disabled={saving}
                      />

                      {/* UNIT */}
                      <span className="absolute inset-y-0 right-3 flex items-center text-sm text-gray-500 dark:text-gray-400 pointer-events-none">
                        KMPL
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Details */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Technical Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Chassis Number
                    </label>
                    <input
                      type="text"
                      value={formData.chassisNumber}
                      maxLength={17}
                      onChange={(e) => {
                        const value = e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, ""); // only A–Z & 0–9

                        handleChange("chassisNumber", value);
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Chassis number"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Engine Number
                    </label>
                    <input
                      type="text"
                      value={formData.engineNumber}
                      maxLength={17}
                      onChange={(e) => {
                        const value = e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, "");

                        handleChange("engineNumber", value);
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Engine number"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Vehicle Ownership
                    </label>
                    <select
                      value={formData.ownerName}
                      onChange={(e) =>
                        handleChange("ownerName", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      disabled={saving}
                    >
                      <option value="Self">Self</option>
                      <option value="Third Party">Third Party</option>
                      <option value="Leased">Leased</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === "documents" && (
            <div className="space-y-4">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Upload Vehicle Documents
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Max 5MB per file (JPG, PNG, PDF). Required documents are marked with *
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {fileTypes.map((fileType) => (
                  <div
                    key={fileType.key}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors"
                  >
                    <div className="flex flex-col h-full">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{fileType.icon}</span>
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              {fileType.label}
                              {fileType.required && (
                                <span className="text-red-500 ml-1">*</span>
                              )}
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {files[fileType.key]?.length || 0} file(s)
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1">
                        {files[fileType.key] &&
                          files[fileType.key].length > 0 ? (
                          <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                            {files[fileType.key].map((file) => (
                              <div
                                key={file.id}
                                className="flex items-center justify-between p-1.5 bg-gray-50 dark:bg-gray-700/50 rounded text-xs"
                              >
                                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                  <FileText className="h-3.5 w-3.5 text-gray-500 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-700 dark:text-gray-300 truncate">
                                      {file.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500">
                                      {formatFileSize(file.size)}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-0.5 flex-shrink-0">
                                  {/* FIXED: Open file in new tab for preview */}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewFile(file)}
                                    className="p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                                    title="Preview"
                                  >
                                    <Eye className="h-3.5 w-3.5 text-gray-500" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeFile(fileType.key, file.id)
                                    }
                                    className="p-0.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-500"
                                    disabled={saving}
                                    title="Remove"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                            <File className="h-8 w-8 text-gray-400 mx-auto mb-1" />
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              No files uploaded
                            </p>
                          </div>
                        )}
                      </div>

                      <label className="mt-2 text-xs px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors font-medium text-center">
                        <Plus className="h-3 w-3 inline mr-1" />
                        Add File
                        <input
                          type="file"
                          multiple
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => handleFileChange(fileType.key, e)}
                          className="hidden"
                          disabled={uploading || saving}
                        />
                      </label>
                      {/* Document Validation Error */}
                      {errors[fileType.key] && (
                        <p className="text-[10px] text-red-500 mt-1 text-center">
                          {errors[fileType.key]}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveTab(
                    activeTab === "details" ? "documents" : "details"
                  )
                }
                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
                disabled={saving}
              >
                {activeTab === "details" ? (
                  <>
                    <File className="h-4 w-4" />
                    Go to Documents
                  </>
                ) : (
                  <>
                    <Car className="h-4 w-4" />
                    Go to Details
                  </>
                )}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancel}
                disabled={saving}
                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {vehicle ? "Update" : "Save"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {previewFile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg p-4 max-w-4xl max-h-[90vh] overflow-auto">

            <button
              onClick={() => setPreviewFile(null)}
              className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <X className="h-5 w-5" />
            </button>

            {previewFile.type?.startsWith("image/") ? (
              <img
                src={previewFile.url}
                alt={previewFile.name}
                className="max-w-full max-h-[80vh] object-contain rounded"
              />
            ) : previewFile.type === "application/pdf" ? (
              <iframe
                src={previewFile.url}
                title={previewFile.name}
                className="w-[900px] h-[80vh] rounded"
              />
            ) : (
              <p className="text-center">Preview not available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ================================================================
   MAIN COMPONENT
================================================================ */
const VehicleManagement = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Own / Hire toggle (default Own)
  const [categoryTab, setCategoryTab] = useState("OWN");

  // Existing modals
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [notification, setNotification] = useState(null);
  const [viewVehicle, setViewVehicle] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [excelFile, setExcelFile] = useState(null);

  // Hire popup
  const [showHirePopup, setShowHirePopup] = useState(false);
  const [editingHire, setEditingHire] = useState(null);

  const { user } = useSelector((state) => state.auth);
  const orgId = user.orgId;
  const userId = user.usersId;

  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, categoryTab]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    loadVehicles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadVehicles = async () => {
    setLoading(true);

    try {
      const response = await vehicleAPI.getVehicles(orgId);

      const apiData = response?.data ?? response;

      console.log("COMPLETE API RESPONSE:", JSON.stringify(apiData, null, 2));

      const list =
        apiData?.paramObjectsMap?.tvehicleVO ??
        apiData?.vehicles ??
        [];

      console.log(
        "VEHICLE CATEGORY FIELDS:",
        list.map((v) => ({
          id: v.id,
          vehicleNumber: v.vehicleNumber,
          driver: v.driver,
          category: v.category,
          vehicleCategory: v.vehicleCategory,
          ownershipType: v.ownershipType,
        }))
      );

      const processedVehicles = (Array.isArray(list) ? list : []).map(
        (vehicle) => {
          const category = String(
            vehicle.category ?? vehicle.vehicleCategory ?? ""
          )
            .trim()
            .toUpperCase();

          return {
            ...vehicle,
            category,
            documents: vehicle.documents || [],
            fuelEfficiency: vehicle.fuelEfficiency || "",
            currentLocation: vehicle.currentLocation || "",
            maintenanceRequired: vehicle.maintenanceRequired || false,
          };
        }
      );

      // Log a snapshot instead of expandable object references
      console.log(
        "PROCESSED VEHICLES:",
        JSON.parse(JSON.stringify(
          processedVehicles.map((v) => ({
            id: v.id,
            vehicleNumber: v.vehicleNumber,
            driver: v.driver,
            category: v.category,
          }))
        ))
      );

      console.log(
        "OWN vehicles:",
        processedVehicles.filter((v) => v.category === "OWN")
      );

      console.log(
        "HIRE vehicles:",
        processedVehicles.filter((v) => v.category === "HIRE")
      );

      setVehicles(processedVehicles);
    } catch (error) {
      console.error("Error loading vehicles:", error);
      setVehicles([]);
      showNotification("Failed to load vehicles", "error");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------
     Filtering
  ------------------------- */
  const filteredVehicles = vehicles.filter((vehicle) => {

    // Category filtering
    const category = String(vehicle.category || "")
      .trim()
      .toUpperCase();

    if (category !== categoryTab) return false;

    // Status filtering
    const rawStatus = String(
      vehicle.status ?? vehicle.active ?? ""
    ).trim().toLowerCase();

    const normalizedStatus =
      ["y", "yes", "active"].includes(rawStatus)
        ? "active"
        : rawStatus;

    if (
      statusFilter !== "all" &&
      normalizedStatus !== statusFilter.toLowerCase()
    ) {
      return false;
    }

    // Search filtering
    const q = searchTerm.trim().toLowerCase();

    if (!q) return true;

    return (
      vehicle.vehicleNumber?.toLowerCase().includes(q) ||
      vehicle.model?.toLowerCase().includes(q) ||
      vehicle.driver?.toLowerCase().includes(q) ||
      vehicle.type?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE);
  const paginatedVehicles = filteredVehicles.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const ownCount = vehicles.filter(
    (v) => v.category === "OWN"
  ).length;

  const hireCount = vehicles.filter(
    (v) => v.category === "HIRE"
  ).length;

  /* -------------------------
     Save / Delete / Edit
  ------------------------- */
  const handleFormSave = async (formData) => {
    try {
      const response = await vehicleAPI.createUpdateVehicle(formData);
      if (response && response.statusFlag === "Ok") {
        await loadVehicles();
        setShowForm(false);
        setEditingVehicle(null);
        showNotification(
          editingVehicle
            ? "Vehicle updated successfully!"
            : "Vehicle added successfully!"
        );
      } else {
        throw new Error(response?.message || "Failed to save vehicle");
      }
    } catch (error) {
      console.error("Error saving vehicle:", error);
      showNotification(`Error: ${error.message}`, "error");
    }
  };

  const handleDeleteVehicle = async (id) => {
    try {
      await vehicleAPI.deleteVehicle(id);
      await loadVehicles();
      setDeleteConfirm(null);
      showNotification("Vehicle deleted successfully!");
    } catch (error) {
      console.error("Error deleting vehicle:", error);
      showNotification(`Error deleting vehicle: ${error.message}`, "error");
    }
  };

  const handleEdit = (vehicle) => {
    const cat = String(vehicle.category || "OWN").toUpperCase();

    if (cat === "HIRE") {
      setEditingHire(vehicle);
      setShowHirePopup(true);
    } else {
      setEditingVehicle(vehicle);
      setShowForm(true);
    }
  };

  const handleAddNew = () => {
    setEditingVehicle(null);
    setShowForm(true);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingVehicle(null);
  };

  /* -------------------------
     Import (Excel)
  ------------------------- */
  const handleExcelChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      showNotification("Please upload a valid Excel file", "error");
      return;
    }
    setExcelFile(file);
  };

  const handleExcelUpload = async () => {
    if (!excelFile) {
      showNotification("Please select Excel file", "error");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("file", excelFile);
      formData.append("orgId", orgId);
      formData.append("createdBy", userId);

      await vehicleAPI.uploadVehcileExcel(formData);
      showNotification("Excel uploaded successfully");
      setShowImportModal(false);
      setExcelFile(null);
      await loadVehicles();
    } catch (error) {
      console.error(error);
      showNotification("Excel upload failed", "error");
    }
  };

  /* -------------------------
     Hire popup
  ------------------------- */
  const handleHire = () => {
    setEditingHire(null);
    setShowHirePopup(true);
  };

  const handleCloseHirePopup = () => {
    setShowHirePopup(false);
    setEditingHire(null);
  };

  const handleHireSave = () => {
    loadVehicles();
    setShowHirePopup(false);
    setEditingHire(null);
    setCategoryTab("HIRE");
    showNotification(
      editingHire ? "Hire vehicle updated!" : "Hire vehicle added!"
    );
  };

  /* -------------------------
     Stats (scoped to tab)
  ------------------------- */
  const categoryVehicles = vehicles.filter(
    (v) => (v.category || "OWN").toUpperCase() === categoryTab
  );
  const stats = {
    total: categoryVehicles.length,
    active: categoryVehicles.filter(
      (v) => (v.status || v.active || "").toLowerCase() === "active"
    ).length,
    maintenance: categoryVehicles.filter(
      (v) => (v.status || "").toLowerCase() === "maintenance"
    ).length,
    documentsExpiring: categoryVehicles.filter((v) => {
      if (!v.insuranceExpiry) return false;
      try {
        const expiryDate = new Date(v.insuranceExpiry);
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);
        return expiryDate >= today && expiryDate <= thirtyDaysFromNow;
      } catch {
        return false;
      }
    }).length,
  };

  /* -------------------------
     UI helpers
  ------------------------- */
  const getStatusBadge = (status) => {
    const s = String(status || "").toLowerCase();

    // Normalize: HIRE records use "y", OWN uses "active"
    const normalized =
      s === "y" || s === "yes" || s === "active"
        ? "active"
        : s;

    const map = {
      active: {
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
        icon: CheckCircle,
        label: "Active",
      },
      maintenance: {
        color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
        icon: AlertTriangle,
        label: "Maintenance",
      },
      inactive: {
        color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
        icon: XCircle,
        label: "Inactive",
      },
    };

    const config = map[normalized] || map.inactive;
    const IconComponent = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        <IconComponent className="h-3 w-3" />
        {config.label}
      </span>
    );
  };

  const getDocumentIcons = (documents = []) => {
    const count = documents.length;
    return (
      <div className="flex items-center gap-1">
        <div className="flex -space-x-1">
          {documents.slice(0, 3).map((doc, i) => (
            <div
              key={i}
              className="w-6 h-6 bg-blue-100 border border-white rounded-full flex items-center justify-center text-xs text-blue-600 font-medium"
            >
              {typeof doc === "string" ? doc.charAt(0) : "D"}
            </div>
          ))}
        </div>
        {count > 3 && <span className="text-xs text-gray-500">+{count - 3}</span>}
        {count === 0 && <span className="text-xs text-gray-400">No documents</span>}
      </div>
    );
  };

  const calculateNextServiceDate = (lastService, intervalDays = 90) => {
    if (!lastService) return null;
    const lastDate = new Date(lastService);
    if (isNaN(lastDate)) return null;
    const next = new Date(lastDate);
    next.setDate(lastDate.getDate() + intervalDays);
    return next;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDaysRemaining = (nextDate) => {
    if (!nextDate) return null;
    return Math.ceil((nextDate - new Date()) / (1000 * 60 * 60 * 24));
  };

  /* -------------------------
     Loading
  ------------------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <TruckIcon className="h-12 w-12 text-indigo-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading vehicles...</p>
        </div>
      </div>
    );
  }

  /* ================================================================
     RENDER
  ================================================================ */
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto px-4">
        {/* Notification */}
        {notification && (
          <div
            className={`fixed top-4 right-4 z-50 px-3.5 py-2.5 rounded-lg shadow-lg ${notification.type === "error"
              ? "bg-red-100 text-red-800 border border-red-300"
              : "bg-green-100 text-green-800 border border-green-300"
              }`}
          >
            <div className="flex items-center gap-1.5 text-sm">
              {notification.type === "error" ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <TruckIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              Vehicle Management
            </h1>
            <div className="flex items-center gap-1.5 mt-3 sm:mt-0">
              <button
                onClick={handleAddNew}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg transition-colors text-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                Own
              </button>
              <button
                onClick={handleHire}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg transition-colors text-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                Hire
              </button>
            </div>
          </div>
        </div>

        {/* Stats (scoped to active tab) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Total Vehicles
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                  {stats.total}
                </p>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <TruckIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Active Vehicles
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                  {stats.active}
                </p>
              </div>
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Under Maintenance
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                  {stats.maintenance}
                </p>
              </div>
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Wrench className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Documents Expiring
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                  {stats.documentsExpiring}
                </p>
              </div>
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters + Import + Own/Hire toggle (inline) */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-700 mb-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
                <input
                  type="text"
                  placeholder="Search by vehicle number, model, driver..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative">
                <select
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 pr-7 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Import + inline Own/Hire toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowImportModal(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Upload className="h-3.5 w-3.5" />
                Import
              </button>

              <div className="flex items-center gap-1 border border-gray-200 dark:border-gray-600 rounded-lg p-0.5">
                <button
                  onClick={() => setCategoryTab("OWN")}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${categoryTab === "OWN"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                >
                  Own
                  <span
                    className={`ml-1.5 text-xs px-1.5 py-0.4 rounded-full ${categoryTab === "OWN"
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                      }`}
                  >
                    {ownCount}
                  </span>
                </button>
                <button
                  onClick={() => setCategoryTab("HIRE")}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${categoryTab === "HIRE"
                    ? "bg-emerald-600 text-white"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                >
                  Hire
                  <span
                    className={`ml-1.5 text-xs px-1.5 py-0.4 rounded-full ${categoryTab === "HIRE"
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                      }`}
                  >
                    {hireCount}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Vehicle Details
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Driver & Location
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {categoryTab === "HIRE" ? "Hire Info" : "Documents"}
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Maintenance
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredVehicles.length === 0 && vehicles.length > 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-6 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Search className="h-10 w-10 text-gray-400 mb-3" />
                        <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">
                          No matching{" "}
                          {categoryTab === "HIRE" ? "hired" : "own"} vehicles found
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                          Try adjusting your search or filter criteria
                        </p>
                        <button
                          onClick={() => {
                            setSearchTerm("");
                            setStatusFilter("all");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          Clear Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : filteredVehicles.length === 0 ? (
                  ""
                ) : (
                  paginatedVehicles.map((vehicle) => {
                    const nextServiceDate = calculateNextServiceDate(
                      vehicle.lastService,
                      vehicle.serviceIntervalDays || 90
                    );
                    const daysRemaining = getDaysRemaining(nextServiceDate);

                    return (
                      <tr
                        key={vehicle.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        {/* VEHICLE INFO */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                              <TruckIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                              <div className="font-semibold text-sm text-gray-900 dark:text-white">
                                {vehicle.vehicleNumber}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {vehicle.model || "—"}
                              </div>
                              <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                {vehicle.type} • {vehicle.capacity || "—"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* STATUS */}
                        <td className="px-4 py-3">
                          {getStatusBadge(
                            (vehicle.status || vehicle.active || "inactive")
                              .toLowerCase()
                          )}
                          {vehicle.maintenanceRequired && (
                            <div className="flex items-center gap-1 mt-1.5 text-xs text-orange-600 dark:text-orange-400">
                              <Wrench className="h-3 w-3" />
                              Maintenance Due
                            </div>
                          )}
                        </td>

                        {/* DRIVER & LOCATION */}
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {vehicle.driver || "Not Assigned"}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            <MapPin className="h-3 w-3" />
                            {vehicle.currentLocation ||
                              vehicle.pickupLocation ||
                              "—"}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                            <Fuel className="h-3 w-3" />
                            {vehicle.fuelEfficiency || "—"}
                          </div>
                        </td>

                        {/* DOCUMENTS or HIRE INFO */}
                        <td className="px-4 py-3">
                          {categoryTab === "HIRE" ? (
                            <div className="text-xs text-gray-600 dark:text-gray-300 space-y-0.5">
                              <div>
                                <span className="text-gray-400">From:</span>{" "}
                                {vehicle.pickupLocation || "—"}
                              </div>
                              <div>
                                <span className="text-gray-400">To:</span>{" "}
                                {vehicle.dropLocation || "—"}
                              </div>
                              <div>
                                <span className="text-gray-400">Cost:</span>{" "}
                                {vehicle.hireCost
                                  ? `₹${Number(
                                    vehicle.hireCost
                                  ).toLocaleString("en-IN")}`
                                  : "—"}
                              </div>
                              <div>
                                <span className="text-gray-400">Date:</span>{" "}
                                {formatDate(vehicle.hireDate)}
                              </div>
                            </div>
                          ) : (
                            <>
                              {getDocumentIcons(vehicle.documents)}
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                                Insurance:{" "}
                                {formatDate(vehicle.insuranceExpiry) || "N/A"}
                              </div>
                            </>
                          )}
                        </td>

                        {/* SERVICE */}
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-900 dark:text-white">
                            Last: {formatDate(vehicle.lastService) || "N/A"}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Next: {formatDate(nextServiceDate)}
                            {nextServiceDate && (
                              <div
                                className={`text-xs mt-0.5 ${daysRemaining <= 0
                                  ? "text-red-500"
                                  : daysRemaining <= 7
                                    ? "text-orange-500"
                                    : "text-green-500"
                                  }`}
                              >
                                {daysRemaining <= 0
                                  ? "Service overdue"
                                  : `${daysRemaining} days remaining`}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* ACTIONS */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setViewVehicle(vehicle)}
                              className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                              title="View Vehicle"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleEdit(vehicle)}
                              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                              title="Edit Vehicle"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-2.5 border-t dark:border-gray-700">
                <span className="text-xs text-gray-500">
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 border rounded disabled:opacity-50"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .slice(
                      Math.max(0, currentPage - 2),
                      Math.min(totalPages, currentPage + 1)
                    )
                    .map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-2.5 py-1 text-xs rounded border ${currentPage === page
                          ? "bg-indigo-600 text-white"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700"
                          }`}
                      >
                        {page}
                      </button>
                    ))}
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(p + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="p-1.5 border rounded disabled:opacity-50"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Empty state */}
          {vehicles.length === 0 && (
            <div className="text-center py-8">
              <Car className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">
                No {categoryTab === "HIRE" ? "hired" : "own"} vehicles found
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                {categoryTab === "HIRE"
                  ? "Add your first hire vehicle to get started"
                  : "Add your first vehicle to get started"}
              </p>
              {categoryTab === "OWN" ? (
                <button
                  onClick={handleAddNew}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg transition-colors text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Your First Vehicle
                </button>
              ) : (
                <button
                  onClick={handleHire}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg transition-colors text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Hire Your First Vehicle
                </button>
              )}
            </div>
          )}
        </div>

        {/* Vehicle Form Modal (own-vehicle editor) */}
        <VehicleForm
          vehicle={editingVehicle}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
          isOpen={showForm}
        />

        {/* Hire Vehicle Popup (create + edit) */}
        <HireVehiclePopup
          isOpen={showHirePopup}
          hire={editingHire}
          onClose={handleCloseHirePopup}
          onSave={handleHireSave}
        />

        {/* View Vehicle modal */}
        {viewVehicle && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl shadow-xl">
              <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                    <Car className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {viewVehicle.vehicleNumber}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {viewVehicle.type} • {viewVehicle.model || "N/A"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setViewVehicle(null)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4 space-y-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Status:</span>
                  {getStatusBadge(
                    (viewVehicle.status || viewVehicle.active || "inactive")
                      .toLowerCase()
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Info label="Driver" value={viewVehicle.driver || "Not Assigned"} />
                  <Info label="Driver Phone" value={viewVehicle.driverPhone || "N/A"} />
                  <Info
                    label="Current Location"
                    value={viewVehicle.currentLocation || "Unknown"}
                  />
                  <Info
                    label="Fuel Efficiency"
                    value={viewVehicle.fuelEfficiency || "N/A"}
                  />
                  <Info
                    label="Insurance Expiry"
                    value={formatDate(viewVehicle.insuranceExpiry)}
                  />
                  <Info
                    label="Fitness Expiry"
                    value={formatDate(viewVehicle.fitnessExpiry)}
                  />
                  <Info
                    label="Next Service"
                    value={formatDate(viewVehicle.nextService)}
                  />
                  <Info
                    label="Maintenance Required"
                    value={viewVehicle.maintenanceRequired ? "Yes" : "No"}
                  />
                  {(viewVehicle.category || "OWN").toUpperCase() === "HIRE" && (
                    <>
                      <Info
                        label="Pickup"
                        value={viewVehicle.pickupLocation || "N/A"}
                      />
                      <Info label="Drop" value={viewVehicle.dropLocation || "N/A"} />
                      <Info
                        label="Hire Cost"
                        value={
                          viewVehicle.hireCost
                            ? `₹${Number(viewVehicle.hireCost).toLocaleString(
                              "en-IN"
                            )}`
                            : "N/A"
                        }
                      />
                      <Info
                        label="Hire Date"
                        value={formatDate(viewVehicle.hireDate)}
                      />
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 px-4 py-2.5 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
                <button
                  onClick={() => setViewVehicle(null)}
                  className="px-3 py-1.5 border rounded text-sm dark:text-white"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const v = viewVehicle;
                    setViewVehicle(null);
                    handleEdit(v);
                  }}
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Import modal */}
        {showImportModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-md">
              <div className="flex items-center justify-between px-5 py-3 border-b dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Upload Files
                </h3>
                <button
                  onClick={() => {
                    setShowImportModal(false);
                    setExcelFile(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              </div>

              <div className="px-5 py-6 text-center space-y-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Choose a file to upload
                </p>
                <label className="inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-5 py-1.5 rounded-lg cursor-pointer transition text-sm">
                  <Upload className="h-4 w-4" />
                  Upload File
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleExcelChange}
                    className="hidden"
                  />
                </label>
                {excelFile && (
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {excelFile.name}
                  </p>
                )}
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = vehicleSampleUpload;
                    link.download = "Vehicle_Sample_Upload.xlsx";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="flex items-center justify-center gap-1.5 mx-auto mt-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-3.5 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm"
                >
                  <Download className="h-3.5 w-3.5" />
                  Sample File
                </button>
              </div>

              <div className="flex justify-between items-center px-5 py-3 border-t dark:border-gray-700">
                <button
                  onClick={() => {
                    setShowImportModal(false);
                    setExcelFile(null);
                  }}
                  className="text-indigo-600 dark:text-indigo-400 text-sm hover:underline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExcelUpload}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg text-sm"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete confirmation modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 w-full max-w-md">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-1.5 bg-red-100 dark:bg-red-900/30 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Delete Vehicle
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Are you sure you want to delete vehicle{" "}
                <strong>{deleteConfirm.vehicleNumber}</strong>? This action cannot
                be undone.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-3.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteVehicle(deleteConfirm.id)}
                  className="px-3.5 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Vehicle
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleManagement;