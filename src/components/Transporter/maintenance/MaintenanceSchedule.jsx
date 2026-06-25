import { AlertTriangle, Calendar, Car, CheckCircle, Clock } from "lucide-react";
import { useState } from "react";

export const MaintenanceSchedule = ({ vehicles, records }) => {
  const [view, setView] = useState("week");

  const upcomingMaintenance = records
    .filter(
      (record) =>
        (record.status === "pending" || record.status === "scheduled") &&
        new Date(record.scheduledDate) > new Date()
    )
    .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate))
    .slice(0, 5);

  const recentCompleted = records
    .filter((record) => record.status === "completed")
    .sort((a, b) => new Date(b.completedDate) - new Date(a.completedDate))
    .slice(0, 3);

  const overdueMaintenance = records.filter((record) => {
    if (record.status === "pending" || record.status === "scheduled") {
      const scheduled = new Date(record.scheduledDate);
      const today = new Date();
      return scheduled < today;
    }
    return false;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  const getDaysUntil = (dateString) => {
    const scheduled = new Date(dateString);
    const today = new Date();
    const diffTime = scheduled - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-4">
      {/* Upcoming Maintenance */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
              Upcoming Maintenance
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setView("week")}
              className={`px-2.5 py-1 text-xs rounded-lg ${view === "week"
                ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
            >
              Week
            </button>
            <button
              onClick={() => setView("month")}
              className={`px-2.5 py-1 text-xs rounded-lg ${view === "month"
                ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
            >
              Month
            </button>
          </div>
        </div>

        {upcomingMaintenance.length === 0 ? (
          <div className="text-center py-6">
            <Calendar className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No upcoming maintenance
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingMaintenance.map((record) => {
              const daysUntil = getDaysUntil(record.scheduledDate);
              return (
                <div
                  key={record.id}
                  className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-0.5">
                        {record.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-0.5">
                          <Car className="h-3 w-3" />
                          {record.vehicleName}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {formatDate(record.scheduledDate)}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${daysUntil <= 1
                        ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                        : daysUntil <= 3
                          ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                          : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                        }`}
                    >
                      {daysUntil === 0 ? "Today" : `${daysUntil}d`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${record.priority === "urgent"
                        ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                        : record.priority === "high"
                          ? "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                        }`}
                    >
                      {record.priority}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {record.odometerReading?.toLocaleString()} km
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Overdue Alerts */}
      {overdueMaintenance.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800 p-4">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-1.5 bg-red-100 dark:bg-red-900/20 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="font-semibold text-sm text-red-700 dark:text-red-300">
              Overdue Maintenance
            </h3>
            <span className="ml-auto bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded-full">
              {overdueMaintenance.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {overdueMaintenance.slice(0, 3).map((record) => (
              <div
                key={record.id}
                className="p-2.5 bg-red-50 dark:bg-red-900/10 rounded-lg"
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">
                    {record.title}
                  </span>
                  <span className="text-xs text-red-600 dark:text-red-400">
                    Overdue
                  </span>
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {record.vehicleName} • Due {formatDate(record.scheduledDate)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recently Completed */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
            <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
            Recently Completed
          </h3>
        </div>

        {recentCompleted.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-3">
            No completed maintenance
          </p>
        ) : (
          <div className="space-y-2.5">
            {recentCompleted.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-900/50 rounded-lg"
              >
                <div>
                  <div className="font-medium text-sm text-gray-900 dark:text-white mb-0.5">
                    {record.title}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    {record.vehicleName}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    ₹{record.cost || 0}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(record.completedDate)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

