import {
  Wrench,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  TrendingUp,
  IndianRupee
} from "lucide-react";

export const MaintenanceStats = ({ records }) => {
  const stats = {
    totalRecords: records.length,
    pending: records.filter(r => r.status === 'pending').length,
    inProgress: records.filter(r => r.status === 'in_progress').length,
    completed: records.filter(r => r.status === 'completed').length,
    overdue: records.filter(r => {
      if (r.status === 'pending' || r.status === 'scheduled') {
        const scheduled = new Date(r.scheduledDate);
        const today = new Date();
        return scheduled < today;
      }
      return false;
    }).length,
    totalCost: records.reduce((sum, record) => sum + (record.cost || record.estimatedCost || 0), 0),
    preventive: records.filter(r => r.type === 'preventive').length,
  };

  const statCards = [
    { title: "Total Records", value: stats.totalRecords, icon: Wrench, color: "blue" },
    { title: "Pending", value: stats.pending, icon: Clock, color: "amber" },
    { title: "In Progress", value: stats.inProgress, icon: AlertTriangle, color: "orange" },
    { title: "Completed", value: stats.completed, icon: CheckCircle, color: "emerald" },
    { title: "Overdue", value: stats.overdue, icon: Calendar, color: "red", urgent: stats.overdue > 0 },
    { title: "Total Cost", value: `₹${stats.totalCost.toLocaleString()}`, icon: IndianRupee, color: "purple" },
  ];

  const colorConfig = {
    blue: { bg: "bg-blue-50 dark:bg-blue-900/20", iconBg: "bg-blue-500" },
    amber: { bg: "bg-amber-50 dark:bg-amber-900/20", iconBg: "bg-amber-500" },
    orange: { bg: "bg-orange-50 dark:bg-orange-900/20", iconBg: "bg-orange-500" },
    emerald: { bg: "bg-emerald-50 dark:bg-emerald-900/20", iconBg: "bg-emerald-500" },
    red: { bg: "bg-red-50 dark:bg-red-900/20", iconBg: "bg-red-500" },
    purple: { bg: "bg-purple-50 dark:bg-purple-900/20", iconBg: "bg-purple-500" },
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
      {statCards.map((stat, idx) => {
        const colors = colorConfig[stat.color];
        return (
          <div
            key={idx}
            className={`bg-white dark:bg-gray-800 rounded-lg border p-2.5 hover:shadow-sm transition-shadow ${stat.urgent
                ? 'border-red-300 dark:border-red-700 ring-1 ring-red-200 dark:ring-red-800'
                : 'border-gray-200 dark:border-gray-700'
              }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 rounded-lg ${colors.bg}`}>
                <div className={`p-1.5 rounded-md ${colors.iconBg}`}>
                  <stat.icon className="h-3.5 w-3.5 text-white" />
                </div>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-0.5">
              {stat.value}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {stat.title}
            </p>
            {stat.urgent && (
              <div className="mt-1.5">
                <div className="w-full h-1 bg-red-100 dark:bg-red-900/30 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full animate-pulse" style={{ width: '70%' }} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};