// components/Transporter/Dashboard/ViewAllEscalations.jsx
import { AlertTriangle, Car, Package, ChevronRight } from "lucide-react";

const ViewAllEscalations = () => {
    const stats = [
        { icon: AlertTriangle, label: "Total Escalations", count: 64, color: "red" },
        { icon: Car, label: "Vehicle Escalations", count: 33, color: "blue" },
        { icon: Package, label: "Inventory Escalations", count: 33, color: "purple" },
    ];

    const colorClasses = {
        red: {
            bg: "bg-red-50 dark:bg-red-900/20",
            icon: "text-red-500 dark:text-red-400",
            border: "border-red-200 dark:border-red-800/30",
            count: "text-red-600 dark:text-red-400",
        },
        blue: {
            bg: "bg-blue-50 dark:bg-blue-900/20",
            icon: "text-blue-500 dark:text-blue-400",
            border: "border-blue-200 dark:border-blue-800/30",
            count: "text-blue-600 dark:text-blue-400",
        },
        purple: {
            bg: "bg-purple-50 dark:bg-purple-900/20",
            icon: "text-purple-500 dark:text-purple-400",
            border: "border-purple-200 dark:border-purple-800/30",
            count: "text-purple-600 dark:text-purple-400",
        },
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                    View All Escalations
                </h3>
                <button className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                    View All
                    <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </div>

            <div className="space-y-2">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    const colors = colorClasses[stat.color];
                    return (
                        <div
                            key={index}
                            className={`
                                flex items-center justify-between px-3 py-2.5 rounded-lg border
                                ${colors.bg} ${colors.border}
                                hover:shadow-sm transition-all duration-200 cursor-pointer
                                group
                            `}
                        >
                            <div className="flex items-center gap-2.5">
                                <div className={`p-1.5 rounded-lg ${colors.bg}`}>
                                    <Icon className={`w-4 h-4 ${colors.icon}`} />
                                </div>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {stat.label}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-lg font-bold ${colors.count}`}>
                                    {stat.count}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ViewAllEscalations;