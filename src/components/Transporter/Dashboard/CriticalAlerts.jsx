// components/Transporter/Dashboard/CriticalAlerts.jsx (Minimal Version)
import { AlertCircle, Car, Users, Package, FileCheck } from "lucide-react";

const CriticalAlerts = () => {
    const alerts = [
        { icon: Car, count: "4 Vehicles", description: "Maintenance overdue", color: "red" },
        { icon: Car, count: "3 Vehicles", description: "Insurance expiring soon", color: "orange" },
        { icon: Users, count: "7 Drivers", description: "License expiring soon", color: "yellow" },
        { icon: FileCheck, count: "5 Vehicles", description: "Fitness certificate expiring", color: "orange" },
        { icon: Package, count: "12 Items", description: "Inventory near expiry", color: "red" },
    ];

    const colorClasses = {
        red: "border-red-200 dark:border-red-800/30 hover:border-red-300 dark:hover:border-red-700/50",
        orange: "border-orange-200 dark:border-orange-800/30 hover:border-orange-300 dark:hover:border-orange-700/50",
        yellow: "border-yellow-200 dark:border-yellow-800/30 hover:border-yellow-300 dark:hover:border-yellow-700/50",
    };

    const iconColorClasses = {
        red: "text-red-500 dark:text-red-400",
        orange: "text-orange-500 dark:text-orange-400",
        yellow: "text-yellow-500 dark:text-yellow-400",
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl pt-5 pl-5 pr-5 pb-2 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                    Critical Alerts
                </h3>
                <span className="text-xs text-gray-400 dark:text-gray-500">{alerts.length} alerts</span>
            </div>

            <div className="space-y-2">
                {alerts.map((alert, index) => {
                    const Icon = alert.icon;
                    return (
                        <div
                            key={index}
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-lg border
                                bg-gray-50/50 dark:bg-gray-700/30
                                ${colorClasses[alert.color]}
                                hover:bg-gray-100 dark:hover:bg-gray-700/50
                                transition-all duration-200 cursor-pointer
                            `}
                        >
                            <Icon className={`w-4 h-4 ${iconColorClasses[alert.color]}`} />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-800 dark:text-white">
                                    {alert.count}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {alert.description}
                                </p>
                            </div>
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0" />
                        </div>
                    );
                })}
            </div>

            <button className="mt-4 w-full text-center text-xs text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                View All Alerts →
            </button>
        </div>
    );
};

export default CriticalAlerts;