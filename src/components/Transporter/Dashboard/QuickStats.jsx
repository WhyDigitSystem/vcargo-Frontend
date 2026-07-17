// components/Transporter/Dashboard/QuickStats.jsx
import {
  Car,
  Users,
  MapPin,
  Fuel,
  DollarSign,
  AlertCircle,
  IndianRupee,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import apiClient from "../../../api/apiClient";

const QuickStats = ({ filterType, setFilterType }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const orgId = user?.orgId;

  // Fetch dashboard data from API
  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get(
        "/api/dashboard/getAllDashBoardStatsDetails",
        {
          params: { orgId, type: filterType },
        }
      );
      console.log("Res==>", response);
      if (response?.status) {
        setDashboardData(response?.paramObjectsMap?.dashboard || {});
      } else {
        throw new Error(
          response?.paramObjectsMap?.message || "Failed to fetch dashboard data"
        );
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orgId) {
      fetchDashboardData();
    }
  }, [orgId, filterType]);

  // Navigation handlers
  const handleNavigate = (path) => {
    navigate(path);
  };

  // Get data from API with fallbacks
  const getAPIData = () => {
    if (!dashboardData) return {};

    const apiData = dashboardData;

    // Calculate total vehicles (active + maintenance)
    const totalVehicles = (apiData.activeVehicle || 0) + (apiData.maintenanceVehicleCount || 0);

    // Calculate total drivers (active + inactive + leave)
    const totalDrivers =
      (apiData.tDriver?.activeDriver || 0) +
      (apiData.tDriver?.inActiveDriver || 0) +
      (apiData.tDriver?.leaveDriver || 0);

    return {
      totalVehicles: totalVehicles || 0,
      activeDrivers: apiData.tDriver?.activeDriver || 0,
      totalTrips: apiData.totalTripCount || 0,
      fuelConsumption: apiData.totalFuel || 0,
      maintenanceCost: apiData.maintenanceCost || 0,
      criticalAlerts: apiData.criticalEscalationCount || 0,
    };
  };

  const data = getAPIData();

  // Format numbers with commas - with null/undefined check
  const formatNumber = (num) => {
    if (num === null || num === undefined || num === '') {
      return '0';
    }
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Format fuel consumption - with null/undefined check
  const formatFuel = (liters) => {
    if (liters === null || liters === undefined || liters === '') {
      return '0 L';
    }
    if (liters >= 1000) {
      return `${(liters / 1000).toFixed(1)}K L`;
    }
    return `${liters} L`;
  };

  // Format currency - with null/undefined check
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || amount === '') {
      return '₹0';
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount}`;
  };

  const stats = [
    {
      label: "Total Vehicles",
      value: formatNumber(data.totalVehicles),
      change: "+0%",
      trend: "up",
      icon: Car,
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      iconColor: "text-blue-600 dark:text-blue-400",
      borderColor: "border-l-blue-500 border-t-blue-500/20",
      progressColor: "bg-blue-500",
      path: "/vehicles",
    },
    {
      label: "Active Drivers",
      value: formatNumber(data.activeDrivers),
      change: "+0%",
      trend: "up",
      icon: Users,
      bgColor: "bg-green-50 dark:bg-green-900/20",
      iconColor: "text-green-600 dark:text-green-400",
      borderColor: "border-l-green-500 border-t-green-500/20",
      progressColor: "bg-green-500",
      path: "/drivers",
    },
    {
      label: "Total Trips",
      value: formatNumber(data.totalTrips),
      change: "+0%",
      trend: "up",
      icon: MapPin,
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      iconColor: "text-purple-600 dark:text-purple-400",
      borderColor: "border-l-purple-500 border-t-purple-500/20",
      progressColor: "bg-purple-500",
      path: "/scheduling",
    },
    {
      label: "Fuel Consumption",
      value: formatFuel(data.fuelConsumption),
      change: "+0%",
      trend: "up",
      icon: Fuel,
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      iconColor: "text-orange-600 dark:text-orange-400",
      borderColor: "border-l-orange-500 border-t-orange-500/20",
      progressColor: "bg-orange-500",
      path: "/fuel-management",
    },
    {
      label: "Maintenance Cost",
      value: formatCurrency(data.maintenanceCost),
      change: "+0%",
      trend: "up",
      icon: IndianRupee,
      bgColor: "bg-indigo-50 dark:bg-indigo-900/20",
      iconColor: "text-indigo-600 dark:text-indigo-400",
      borderColor: "border-l-indigo-500 border-t-indigo-500/20",
      progressColor: "bg-indigo-500",
      path: "/maintenance",
    },
    {
      label: "Critical Alerts",
      value: data.criticalAlerts,
      change: "+0",
      trend: "up",
      icon: AlertCircle,
      bgColor: "bg-red-50 dark:bg-red-900/20",
      iconColor: "text-red-600 dark:text-red-400",
      borderColor: "border-l-red-500 border-t-red-500/20",
      progressColor: "bg-red-500",
      path: "/escalation",
    },
  ];

  // Loading State
  if (loading && !dashboardData) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-xl p-4 border-2 border-gray-100 dark:border-gray-700 shadow-sm h-[110px] animate-pulse"
          >
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
              </div>
              <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="ml-auto text-xs text-red-600 dark:text-red-400 hover:underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <div
            key={index}
            onClick={() => handleNavigate(stat.path)}
            className={`group bg-white dark:bg-gray-800 rounded-xl p-4 border-2 ${stat.borderColor} border-r border-b border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:scale-105 transition-all duration-300 h-[110px] flex flex-col justify-between cursor-pointer`}
          >
            {/* Top Content */}
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 truncate">
                  {stat.label}
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-800 dark:text-white leading-none">
                  {stat.value}
                </p>
              </div>

              <div
                className={`ml-3 p-2 rounded-xl ${stat.bgColor} group-hover:scale-110 transition-transform duration-300`}
              >
                <Icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="w-full h-1 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${stat.progressColor}`}
                  style={{
                    width: `${Math.min(
                      Math.abs(parseInt(stat.change)) * 5 || 10,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default QuickStats;