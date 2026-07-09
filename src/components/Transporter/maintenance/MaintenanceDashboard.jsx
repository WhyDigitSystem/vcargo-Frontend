// MaintenanceDashboard.js
import { Plus, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { maintananceAPI } from "../../../api/maintananceAPI";
import vehicleAPI from "../../../api/TvehicleAPI";
import { MaintenanceForm } from "./MaintenanceForm";
import { MaintenanceList } from "./MaintenanceList";
import { MaintenanceSchedule } from "./MaintenanceSchedule";
import { MaintenanceStats } from "./MaintenanceStats";
import { useSelector } from "react-redux";

export const MaintenanceDashboard = () => {
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRecords, setSelectedRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const [vehicles, setVehicles] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    vehicleId: "all",
    type: "all",
    priority: "all",
    dateRange: "all",
    fromDate: "",
    toDate: "",
  });

  // Organization ID - should come from auth context or props
  const { user } = useSelector((state) => state.auth);
  const orgId = user.orgId;

  // Fetch maintenance records
  // useEffect(() => {
  //   fetchMaintenanceRecords();
  // }, [pagination.page, pagination.count]);

  useEffect(() => {
    fetchMaintenanceRecords();
  }, []);

  useEffect(() => {
    loadVehicles();
  }, []);

  const fetchMaintenanceRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      // Prepare filters for API
      const apiFilters = {};

      // Only add filters that are not "all"
      if (filters.status !== "all") apiFilters.status = filters.status;
      if (filters.vehicleId !== "all") apiFilters.vehicleId = filters.vehicleId;
      if (filters.type !== "all") apiFilters.type = filters.type;
      if (filters.priority !== "all") apiFilters.priority = filters.priority;
      if (filters.search) apiFilters.search = filters.search;

      console.log("Fetching maintenance with filters:", apiFilters);

      const response = await maintananceAPI.getAllMaintenance(orgId);

      console.log("Maintenance API Response:", response);

      setMaintenanceRecords(response.maintenanceRecords || []);

      if (response.message) {
        // toast.success(response.message);
      }
    } catch (err) {
      console.error("Error fetching maintenance records:", err);
      setError(err.message || "Failed to load maintenance records");
      toast.error(err.message || "Failed to load maintenance records");
    } finally {
      setLoading(false);
    }
  };

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const vehiclesResponse = await vehicleAPI.getVehicles(orgId);
      const vehicleList = vehiclesResponse.vehicles.map((vehicle) => ({
        id: vehicle.id,
        vehicleId: vehicle.Id,
        registrationNumber: vehicle.vehicleNumber,
        make: vehicle.type || "Unknown",
        model: vehicle.model || "",
      }));
      setVehicles(vehicleList);
    } catch (error) {
      console.error("Error loading initial data:", error);
      // Fallback to sample data if API fails
      // setVehicles(sampleData.vehicles);
      // setDrivers(sampleData.drivers);
      // setFuelEntries(sampleData.fuelEntries);
      // setFilteredEntries(sampleData.fuelEntries);
      // calculateStats(sampleData.fuelEntries);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = async (recordData) => {
    try {
      // TODO: Implement create/update API calls
      console.log("Saving record:", recordData);

      if (editingRecord) {
        // Update existing record
        toast.success("Maintenance record updated successfully");
      } else {
        // Create new record
        toast.success("Maintenance record created successfully");
      }

      // Refresh the list after save
      await fetchMaintenanceRecords();
      setShowForm(false);
      setEditingRecord(null);
    } catch (error) {
      console.error("Error saving maintenance record:", error);
      toast.error(error.message || "Failed to save maintenance record");
    }
  };

  const handleDeleteRecord = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this maintenance record?"
      )
    ) {
      return;
    }

    try {
      // TODO: Implement delete API call
      console.log("Deleting record:", id);

      // For now, just filter out from local state
      setMaintenanceRecords((prev) =>
        prev.filter((record) => record.id !== id)
      );
      toast.success("Maintenance record deleted successfully");
    } catch (error) {
      console.error("Error deleting maintenance record:", error);
      toast.error("Failed to delete maintenance record");
    }
  };

  const handleEditRecord = (record) => {
    setEditingRecord(record);
    setShowForm(true);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);

    setFilters((prev) => ({
      ...prev,
      dateRange: tab,
      fromDate: "",
      toDate: "",
    }));
  };

  // Update these functions with proper date handling
  const isYesterday = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    return d.getTime() === yesterday.getTime();
  };

  const isToday = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return d.getTime() === today.getTime();
  };

  const isWithinWeek = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    return d >= weekAgo && d <= today;
  };

  const isWithinMonth = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    return d >= monthAgo && d <= today;
  };

  const handleStatusChange = async (id, status) => {
    try {
      // TODO: Implement status update API call
      console.log("Updating status:", id, status);

      // Update local state
      setMaintenanceRecords((prev) =>
        prev.map((record) =>
          record.id === id ? { ...record, status } : record
        )
      );

      toast.success(`Status updated to ${status.replace("_", " ")}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedRecords.length === 0) {
      toast.error("Please select records to perform bulk action");
      return;
    }

    try {
      // TODO: Implement bulk action API calls
      console.log("Bulk action:", action, "on records:", selectedRecords);

      switch (action) {
        case "delete":
          if (
            window.confirm(`Delete ${selectedRecords.length} selected records?`)
          ) {
            // For now, just filter out from local state
            setMaintenanceRecords((prev) =>
              prev.filter((record) => !selectedRecords.includes(record.id))
            );
            setSelectedRecords([]);
            toast.success("Selected records deleted successfully");
          }
          break;

        case "status_pending":
        case "status_in_progress":
        case "status_completed":
          const status = action.split("_")[1];
          setMaintenanceRecords((prev) =>
            prev.map((record) =>
              selectedRecords.includes(record.id)
                ? { ...record, status }
                : record
            )
          );
          toast.success(`Status updated for ${selectedRecords.length} records`);
          break;

        default:
          toast.info(`Bulk action "${action}" executed`);
      }
    } catch (error) {
      console.error("Error in bulk action:", error);
      toast.error("Failed to perform bulk action");
    }
  };

  const handleRefresh = () => {
    fetchMaintenanceRecords();
  };

  // Apply local filters
  // Apply local filters
  const filteredRecords = maintenanceRecords.filter((record) => {
    const matchesSearch =
      !filters.search ||
      record.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
      record.vehicleName?.toLowerCase().includes(filters.search.toLowerCase()) ||
      (record.serviceCenter || "").toLowerCase().includes(filters.search.toLowerCase()) ||
      (record.description || "").toLowerCase().includes(filters.search.toLowerCase()) ||
      (record.mechanic || "").toLowerCase().includes(filters.search.toLowerCase());

    const matchesStatus =
      filters.status === "all" || record.status === filters.status;

    const matchesVehicle =
      filters.vehicleId === "all" || record.vehicleId === filters.vehicleId;

    const matchesType =
      filters.type === "all" || record.type === filters.type;

    const matchesPriority =
      filters.priority === "all" || record.priority === filters.priority;

    // Get date from record - try multiple possible date fields
    const dateStr = record.serviceDate || record.date || record.scheduledDate || record.completedDate || record.createdAt;

    // If no date exists and date filter is active, exclude the record
    if (!dateStr && filters.dateRange !== "all") {
      return false;
    }

    let matchesDate = true;

    if (dateStr) {
      const recordDate = new Date(dateStr);
      recordDate.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      switch (filters.dateRange) {
        case "yesterday": {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          yesterday.setHours(0, 0, 0, 0);
          matchesDate = recordDate.getTime() === yesterday.getTime();
          break;
        }
        case "today": {
          matchesDate = recordDate.getTime() === today.getTime();
          break;
        }
        case "week": {
          const weekAgo = new Date(today);
          weekAgo.setDate(weekAgo.getDate() - 7);
          weekAgo.setHours(0, 0, 0, 0);
          matchesDate = recordDate >= weekAgo && recordDate <= today;
          break;
        }
        case "month": {
          const monthAgo = new Date(today);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          monthAgo.setHours(0, 0, 0, 0);
          matchesDate = recordDate >= monthAgo && recordDate <= today;
          break;
        }
        default:
          matchesDate = true;
      }

      // Apply custom date range if provided and date matches so far
      if (matchesDate && (filters.fromDate || filters.toDate)) {
        if (filters.fromDate) {
          const from = new Date(filters.fromDate);
          from.setHours(0, 0, 0, 0);
          if (recordDate < from) {
            matchesDate = false;
          }
        }

        if (filters.toDate) {
          const to = new Date(filters.toDate);
          to.setHours(23, 59, 59, 999);
          if (recordDate > to) {
            matchesDate = false;
          }
        }
      }
    }

    return (
      matchesSearch &&
      matchesStatus &&
      matchesVehicle &&
      matchesType &&
      matchesPriority &&
      matchesDate
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-4">
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-lg flex items-center justify-between text-sm">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-800 hover:text-red-900">
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Repair & Maintenance
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl shadow-sm dark:border-gray-600">
            <button
              onClick={() => handleTabChange('yesterday')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'yesterday'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              Yesterday
            </button>
            <button
              onClick={() => handleTabChange('today')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'today'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              Today
            </button>
            <button
              onClick={() => handleTabChange('week')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'week'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              This Week
            </button>
            <button
              onClick={() => handleTabChange('month')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'month'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              This Month
            </button>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            disabled={loading}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <MaintenanceStats records={maintenanceRecords} />

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Loading maintenance records...
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!loading && (
        <>
          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Maintenance List */}
            <div className="lg:col-span-3">
              <MaintenanceList
                records={filteredRecords}
                onEdit={handleEditRecord}
                onDelete={handleDeleteRecord}
                onStatusChange={handleStatusChange}
                selectedRecords={selectedRecords}
                onSelectRecord={setSelectedRecords}
                loading={loading}
              />
            </div>
          </div>

          <MaintenanceSchedule
            vehicles={vehicles}
            records={maintenanceRecords}
          />
        </>
      )}

      {/* Maintenance Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen p-3">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => {
                setShowForm(false);
                setEditingRecord(null);
              }}
            />
            <MaintenanceForm
              record={editingRecord}
              vehicles={vehicles}
              onSave={handleSaveRecord}
              onCancel={() => {
                setShowForm(false);
                setEditingRecord(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
