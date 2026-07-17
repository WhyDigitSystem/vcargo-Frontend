// components/Transporter/Dashboard/VehicleEscalation.jsx
import { useEffect, useState } from "react";
import { Car, AlertTriangle, AlertCircle, AlertOctagon, CheckCircle } from "lucide-react";
import apiClient from "../../../api/apiClient";

const VehicleEscalation = () => {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({
    totalExpiringVehicles: 0,
    totalActiveVehicles: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const orgId = JSON.parse(localStorage.getItem('user'))?.orgId || '';

  // Map severity levels to colors and icons
  const severityConfig = {
    critical: {
      label: "Critical",
      color: "bg-red-500",
      bgColor: "bg-red-50 dark:bg-red-900/20",
      textColor: "text-red-600 dark:text-red-400",
      icon: AlertOctagon,
      borderColor: "border-red-200 dark:border-red-800/30"
    },
    high: {
      label: "High",
      color: "bg-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      textColor: "text-orange-600 dark:text-orange-400",
      icon: AlertTriangle,
      borderColor: "border-orange-200 dark:border-orange-800/30"
    },
    medium: {
      label: "Medium",
      color: "bg-yellow-500",
      bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
      textColor: "text-yellow-600 dark:text-yellow-400",
      icon: AlertCircle,
      borderColor: "border-yellow-200 dark:border-yellow-800/30"
    },
    low: {
      label: "Low",
      color: "bg-green-500",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      textColor: "text-green-600 dark:text-green-400",
      icon: CheckCircle,
      borderColor: "border-green-200 dark:border-green-800/30"
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiClient.get(
          `/api/dashboard/getExpirySummaryDashboard?orgId=${orgId}`
        );

        if (response && response.paramObjectsMap && response.paramObjectsMap.dashboard) {
          const dashboardData = response.paramObjectsMap.dashboard;

          if (dashboardData.summary) {
            const summaryData = dashboardData.summary;
            setSummary({
              totalExpiringVehicles: summaryData.totalExpiringVehicles || 0,
              totalActiveVehicles: summaryData.totalActiveVehicles || 0,
              critical: summaryData.critical || 0,
              high: summaryData.high || 0,
              medium: summaryData.medium || 0,
              low: summaryData.low || 0
            });

            // Format data for the chart
            const chartData = [
              {
                level: "critical",
                count: summaryData.critical || 0,
                ...severityConfig.critical
              },
              {
                level: "high",
                count: summaryData.high || 0,
                ...severityConfig.high
              },
              {
                level: "medium",
                count: summaryData.medium || 0,
                ...severityConfig.medium
              },
              {
                level: "low",
                count: summaryData.low || 0,
                ...severityConfig.low
              }
            ];

            setData(chartData);
          }
        } else {
          setData([]);
          setSummary({
            totalExpiringVehicles: 0,
            totalActiveVehicles: 0,
            critical: 0,
            high: 0,
            medium: 0,
            low: 0
          });
        }
      } catch (err) {
        console.error("Error fetching vehicle escalation data:", err);
        setError("Failed to load vehicle escalation data");
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [orgId]);

  const maxCount = Math.max(...data.map(d => d.count), 1);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-4">
          <Car className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Vehicle Escalation
          </h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center justify-between mb-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-10"></div>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gray-300 dark:bg-gray-600 h-2 rounded-full w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-4">
          <Car className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Vehicle Escalation
          </h3>
        </div>
        <div className="text-center py-4">
          <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20">
            <Car className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
              Vehicle Escalation
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {summary.totalExpiringVehicles} expiring · {summary.totalActiveVehicles} active
            </p>
          </div>
        </div>
        {summary.totalExpiringVehicles > 0 && (
          <div className="text-xs px-2 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg font-medium">
            {summary.critical} Critical
          </div>
        )}
      </div>

      <div className="space-y-3">
        {data.length === 0 || data.every(item => item.count === 0) ? (
          <div className="text-center py-6">
            <Car className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-xs text-gray-500 dark:text-gray-400">No vehicle escalations</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">All vehicles are compliant</p>
          </div>
        ) : (
          data.map((item, index) => {
            const Icon = item.icon;
            const percentage = (item.count / maxCount) * 100;

            return (
              <div key={index}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 ${item.textColor}`} />
                    <span className="text-xs text-gray-600 dark:text-gray-300">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-gray-800 dark:text-white">
                    {item.count}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`${item.color} h-1.5 rounded-full transition-all duration-700 ease-out`}
                    style={{
                      width: `${percentage}%`,
                      minWidth: item.count > 0 ? '4px' : '0'
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer summary stats */}
      {summary.totalExpiringVehicles > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {summary.critical > 0 && (
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400">{summary.critical} Critical</span>
              </div>
            )}
            {summary.high > 0 && (
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400">{summary.high} High</span>
              </div>
            )}
            {summary.medium > 0 && (
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400">{summary.medium} Medium</span>
              </div>
            )}
            {summary.low > 0 && (
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400">{summary.low} Low</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleEscalation;