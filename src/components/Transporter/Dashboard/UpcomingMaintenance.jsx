// components/Transporter/Dashboard/UpcomingMaintenance.jsx
import { useState, useEffect } from "react";
import { Calendar, Wrench, Clock, X, AlertTriangle } from "lucide-react";
import apiClient from "../../../api/apiClient";

const UpcomingMaintenance = () => {
  const [maintenanceItems, setMaintenanceItems] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [summary, setSummary] = useState({ high: 0, medium: 0, low: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const orgId = JSON.parse(localStorage.getItem('user'))?.orgId || '';

  const priorityColors = {
    High: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800/30",
    Medium: "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800/30",
    Low: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/30",
  };

  // Format date from YYYY-MM-DD to DD MMM YYYY
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiClient.get(
          `/api/dashboard/getUpcomingMaintenanceDashboard?orgId=${orgId}`
        );

        if (response && response.paramObjectsMap && response.paramObjectsMap.dashboard) {
          const dashboardData = response.paramObjectsMap.dashboard;

          // Set summary data
          if (dashboardData.summary) {
            setSummary({
              high: dashboardData.summary.high || 0,
              medium: dashboardData.summary.medium || 0,
              low: dashboardData.summary.low || 0,
              total: dashboardData.summary.total || 0
            });
          }

          // Set maintenance list
          if (dashboardData.maintenanceList && dashboardData.maintenanceList.length > 0) {
            const formattedItems = dashboardData.maintenanceList.map(item => ({
              vehicle: item.vehicle || "N/A",
              service: item.service || "N/A",
              date: formatDate(item.scheduledDate),
              days: `${item.daysLeft || 0} Day${item.daysLeft !== 1 ? 's' : ''}`,
              priority: item.priority || "Low",
              rawDate: item.scheduledDate,
              daysLeft: item.daysLeft || 0
            }));

            // Store all items
            setAllItems(formattedItems);

            // Show only first 5 items
            setMaintenanceItems(formattedItems.slice(0, 5));
          } else {
            setMaintenanceItems([]);
            setAllItems([]);
          }
        } else {
          setMaintenanceItems([]);
          setAllItems([]);
          setSummary({ high: 0, medium: 0, low: 0, total: 0 });
        }
      } catch (err) {
        console.error("Error fetching maintenance data:", err);
        setError("Failed to load maintenance data");
        setMaintenanceItems([]);
        setAllItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [orgId]);

  // Modal Component
  const ViewAllModal = () => {
    if (!showModal) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[80vh] shadow-2xl">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Upcoming Maintenance
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {allItems.length} services scheduled
              </p>
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 overflow-y-auto max-h-[calc(80vh-8rem)]">
            {allItems.length === 0 ? (
              <div className="text-center py-12">
                <Wrench className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming maintenance</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">All vehicles are in good condition</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                      <th className="pb-2 pr-3 font-medium">Vehicle</th>
                      <th className="pb-2 pr-3 font-medium">Service</th>
                      <th className="pb-2 pr-3 font-medium">Date</th>
                      <th className="pb-2 pr-3 font-medium">Days Left</th>
                      <th className="pb-2 font-medium">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allItems.map((item, index) => {
                      const isUrgent = item.daysLeft <= 3;
                      return (
                        <tr
                          key={index}
                          className="border-b border-gray-100 dark:border-gray-700/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                        >
                          <td className="py-2 pr-3 text-xs font-medium text-gray-800 dark:text-white whitespace-nowrap">
                            {item.vehicle}
                          </td>
                          <td className="py-2 pr-3 text-xs text-gray-600 dark:text-gray-300">
                            {item.service}
                          </td>
                          <td className="py-2 pr-3 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                              {item.date}
                            </div>
                          </td>
                          <td className="py-2 pr-3 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                              <span className={isUrgent ? "text-red-600 dark:text-red-400 font-medium" : ""}>
                                {item.days}
                              </span>
                              {isUrgent && (
                                <AlertTriangle className="w-3 h-3 text-red-500" />
                              )}
                            </div>
                          </td>
                          <td className="py-2">
                            <span
                              className={`
                                text-[10px] px-2 py-0.5 rounded-full font-medium border
                                ${priorityColors[item.priority]}
                              `}
                            >
                              {item.priority}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex justify-between items-center p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              {summary.high > 0 && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{summary.high} High</span>
                </div>
              )}
              {summary.medium > 0 && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{summary.medium} Medium</span>
                </div>
              )}
              {summary.low > 0 && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{summary.low} Low</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl pt-2 pl-6 pr-4 pb-2 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/20">
              <Wrench className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
              Upcoming Maintenance
            </h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                <th className="pb-1.5 pr-2 font-medium">Vehicle</th>
                <th className="pb-1.5 pr-2 font-medium">Service</th>
                <th className="pb-1.5 pr-2 font-medium">Date</th>
                <th className="pb-1.5 pr-2 font-medium">Days Left</th>
                <th className="pb-1.5 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
                  <td className="py-1.5 pr-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 animate-pulse"></div>
                  </td>
                  <td className="py-1.5 pr-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 animate-pulse"></div>
                  </td>
                  <td className="py-1.5 pr-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
                  </td>
                  <td className="py-1.5 pr-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
                  </td>
                  <td className="py-1.5">
                    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-12 animate-pulse"></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl pt-2 pl-6 pr-4 pb-2 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/20">
              <Wrench className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
              Upcoming Maintenance
            </h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                <th className="pb-1.5 pr-2 font-medium">Vehicle</th>
                <th className="pb-1.5 pr-2 font-medium">Service</th>
                <th className="pb-1.5 pr-2 font-medium">Date</th>
                <th className="pb-1.5 pr-2 font-medium">Days Left</th>
                <th className="pb-1.5 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan="5" className="py-8 text-center">
                  <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Calculate the minimum height for the table body
  const getMinHeight = () => {
    // Show at least 5 rows height (even if empty)
    const rowHeight = 32; // py-1.5 = 6px * 2 + text height ~ 20px = ~32px
    const headerHeight = 30;
    return `${headerHeight + (5 * rowHeight)}px`;
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-xl pt-4 pl-6 pr-4 pb-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/20">
              <Wrench className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
              Upcoming Maintenance
            </h3>
          </div>
          {allItems.length > 5 && (
            <button
              onClick={() => setShowModal(true)}
              className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              View All →
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                <th className="pb-1.5 pr-2 font-medium">Vehicle</th>
                <th className="pb-1.5 pr-2 font-medium">Service</th>
                <th className="pb-1.5 pr-2 font-medium">Date</th>
                <th className="pb-1.5 pr-2 font-medium">Days Left</th>
                <th className="pb-1.5 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody>
              {maintenanceItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center" style={{ height: '200px' }}>
                    <Wrench className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-xs text-gray-500 dark:text-gray-400">No upcoming maintenance</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">All vehicles are in good condition</p>
                  </td>
                </tr>
              ) : (
                <>
                  {maintenanceItems.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 dark:border-gray-700/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors cursor-pointer group"
                    >
                      <td className="py-1.5 pr-2 text-xs font-medium text-gray-800 dark:text-white whitespace-nowrap">
                        {item.vehicle}
                      </td>
                      <td className="py-1.5 pr-2 text-xs text-gray-600 dark:text-gray-300">
                        {item.service}
                      </td>
                      <td className="py-1.5 pr-2 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                          {item.date}
                        </div>
                      </td>
                      <td className="py-1.5 pr-2 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                          {item.days}
                        </div>
                      </td>
                      <td className="py-1.5">
                        <span
                          className={`
                            text-[10px] px-2 py-0.5 rounded-full font-medium border
                            ${priorityColors[item.priority]}
                          `}
                        >
                          {item.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {/* Add empty rows to maintain height if less than 5 items */}
                  {maintenanceItems.length > 0 && maintenanceItems.length < 5 && (
                    Array.from({ length: 5 - maintenanceItems.length }).map((_, index) => (
                      <tr key={`empty-${index}`} className="border-b border-gray-50 dark:border-gray-700/20 last:border-0">
                        <td colSpan="5" className="py-1.5" style={{ height: '32px' }}>
                          <span className="text-transparent">-</span>
                        </td>
                      </tr>
                    ))
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View All Modal */}
      <ViewAllModal />
    </>
  );
};

export default UpcomingMaintenance;