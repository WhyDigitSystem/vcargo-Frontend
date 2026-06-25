import {
  AlertTriangle,
  BarChart3,
  Car,
  DollarSign,
  Gauge,
  Layers,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

export const TyreStats = ({ stats, loading = false }) => {
  const statCards = [
    {
      title: "Total Tyres",
      value: stats?.totalTyres || 0,
      icon: Layers,
      color: "blue",
    },
    {
      title: "Total Investment",
      value: stats?.totalCost || "₹0",
      icon: DollarSign,
      color: "purple",
    },
    {
      title: "Average Cost",
      value: stats?.avgCost || "₹0",
      icon: BarChart3,
      color: "emerald",
    },
    {
      title: "Avg Tread Depth",
      value: stats?.avgTreadDepth || "0%",
      icon: Gauge,
      color: "cyan",
    },
    {
      title: "Needs Attention",
      value: stats?.needsAttention || 0,
      icon: AlertTriangle,
      color: "amber",
      isWarning: true,
    },
    {
      title: "Active Vehicles",
      value: stats?.byPosition
        ? stats.byPosition.front +
        stats.byPosition.rear +
        stats.byPosition.spare
        : 0,
      icon: Car,
      color: "indigo",
    },
  ];

  const colorConfig = {
    blue: {
      bg: "bg-blue-50 dark:bg-blue-900/20",
      iconBg: "bg-blue-500",
      text: "text-blue-600 dark:text-blue-400",
      border: "border-blue-200 dark:border-blue-800",
    },
    emerald: {
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      iconBg: "bg-emerald-500",
      text: "text-emerald-600 dark:text-emerald-400",
      border: "border-emerald-200 dark:border-emerald-800",
    },
    amber: {
      bg: "bg-amber-50 dark:bg-amber-900/20",
      iconBg: "bg-amber-500",
      text: "text-amber-600 dark:text-amber-400",
      border: "border-amber-200 dark:border-amber-800",
    },
    red: {
      bg: "bg-red-50 dark:bg-red-900/20",
      iconBg: "bg-red-500",
      text: "text-red-600 dark:text-red-400",
      border: "border-red-200 dark:border-red-800",
    },
    purple: {
      bg: "bg-purple-50 dark:bg-purple-900/20",
      iconBg: "bg-purple-500",
      text: "text-purple-600 dark:text-purple-400",
      border: "border-purple-200 dark:border-purple-800",
    },
    cyan: {
      bg: "bg-cyan-50 dark:bg-cyan-900/20",
      iconBg: "bg-cyan-500",
      text: "text-cyan-600 dark:text-cyan-400",
      border: "border-cyan-200 dark:border-cyan-800",
    },
    indigo: {
      bg: "bg-indigo-50 dark:bg-indigo-900/20",
      iconBg: "bg-indigo-500",
      text: "text-indigo-600 dark:text-indigo-400",
      border: "border-indigo-200 dark:border-indigo-800",
    },
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[...Array(6)].map((_, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 animate-pulse"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700">
                <div className="p-1.5 rounded-md bg-gray-200 dark:bg-gray-600">
                  <div className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="h-5 w-10 bg-gray-100 dark:bg-gray-700 rounded-full" />
            </div>
            <div className="h-7 bg-gray-100 dark:bg-gray-700 rounded mb-1.5" />
            <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((stat, idx) => {
          const colors = colorConfig[stat.color];

          return (
            <div
              key={idx}
              className={`bg-white dark:bg-gray-800 rounded-lg border ${colors.border} p-3 hover:shadow-sm transition-shadow ${stat.isWarning ? "ring-1 ring-amber-200 dark:ring-amber-800" : ""
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${colors.bg}`}>
                  <div className={`p-1.5 rounded-md ${colors.iconBg}`}>
                    <stat.icon className="h-3.5 w-3.5 text-white" />
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-0.5">
                {stat.value}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                {stat.title}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
