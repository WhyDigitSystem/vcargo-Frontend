// components/Transporter/Dashboard/CriticalAlerts.jsx
import { useEffect, useState } from "react";
import { AlertCircle, Car, Users, Package, FileCheck, Calendar, Shield, X, Clock } from "lucide-react";
import apiClient from "../../../api/apiClient";

const CriticalAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [allEscalations, setAllEscalations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedType, setSelectedType] = useState(null);
    const orgId = JSON.parse(localStorage.getItem('user'))?.orgId || '';

    // Map escalation types to icons and descriptions
    const getAlertConfig = (type, severity) => {
        const configs = {
            "Vehicle Maintenance Due": {
                icon: Car,
                label: "Maintenance Due",
                color: severity === "Critical" ? "red" : "orange"
            },
            "Insurance Expiry": {
                icon: Shield,
                label: "Insurance Expiry",
                color: severity === "Critical" ? "red" : severity === "High" ? "orange" : "yellow"
            },
            "Fitness Expiry": {
                icon: FileCheck,
                label: "Fitness Expiry",
                color: severity === "Critical" ? "red" : severity === "High" ? "orange" : "yellow"
            },
            "PUC Expiry": {
                icon: AlertCircle,
                label: "PUC Expiry",
                color: severity === "Critical" ? "red" : severity === "High" ? "orange" : "yellow"
            },
            "Driver License Expiry": {
                icon: Users,
                label: "License Expiry",
                color: severity === "Critical" ? "red" : severity === "High" ? "orange" : "yellow"
            }
        };
        return configs[type] || { icon: AlertCircle, label: "Alert", color: "yellow" };
    };

    // Group escalations by type
    const groupByType = (escalations) => {
        const grouped = {};
        escalations.forEach(item => {
            const config = getAlertConfig(item.type, item.severity);
            if (!grouped[item.type]) {
                grouped[item.type] = {
                    type: item.type,
                    label: config.label,
                    icon: config.icon,
                    color: config.color,
                    items: [],
                    count: 0,
                    criticalCount: 0,
                    highCount: 0
                };
            }
            grouped[item.type].items.push(item);
            grouped[item.type].count++;
            if (item.severity === "Critical") grouped[item.type].criticalCount++;
            if (item.severity === "High") grouped[item.type].highCount++;
        });
        return Object.values(grouped);
    };

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get(
                    `/api/dashboard/getEscalationDashboard?orgId=${orgId}`
                );

                if (response) {
                    const dashboardData = response.paramObjectsMap.dashboard;
                    const allEscalationsData = dashboardData.escalations;

                    setAllEscalations(allEscalationsData);

                    // Filter critical and high severity
                    const criticalEscalations = allEscalationsData
                        .filter(item => item.severity === "Critical" || item.severity === "High");

                    // Group by type for summary view
                    const groupedData = groupByType(criticalEscalations);

                    // Sort: Critical first, then by count
                    groupedData.sort((a, b) => {
                        if (a.criticalCount !== b.criticalCount) {
                            return b.criticalCount - a.criticalCount;
                        }
                        return b.count - a.count;
                    });

                    // Take top 6 for display
                    const topAlerts = groupedData.slice(0, 6).map(group => ({
                        icon: group.icon,
                        count: group.count,
                        description: `${group.label} - ${group.criticalCount} critical, ${group.highCount} high priority`,
                        color: group.color,
                        type: group.type,
                        items: group.items
                    }));

                    setAlerts(topAlerts);
                }
            } catch (err) {
                console.error("Error fetching alerts:", err);
                setError("Failed to load alerts");
                setAlerts(getFallbackAlerts());
            } finally {
                setLoading(false);
            }
        };

        fetchAlerts();
    }, [orgId]);

    // Fallback static data
    const getFallbackAlerts = () => {
        return [
            { icon: Car, count: 4, description: "Maintenance overdue - 2 critical", color: "red", type: "Vehicle Maintenance Due" },
            { icon: Car, count: 3, description: "Insurance expiring soon - 1 critical", color: "orange", type: "Insurance Expiry" },
            { icon: Users, count: 7, description: "License expiring soon - 0 critical", color: "yellow", type: "Driver License Expiry" },
            { icon: FileCheck, count: 5, description: "Fitness certificate expiring - 2 critical", color: "orange", type: "Fitness Expiry" },
        ];
    };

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

    const getSeverityBadge = (severity) => {
        const badges = {
            "Critical": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
            "High": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
            "Medium": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
            "Low": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
        };
        return badges[severity] || "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    };

    const getStatusBadge = (status) => {
        const badges = {
            "ACTIVE": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
            "scheduled": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
            "Scheduled": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
            "Leave": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
            "Active": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
        };
        return badges[status] || "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    };

    const handleViewAll = () => {
        // Get all critical and high escalations
        const criticalHighItems = allEscalations
            .filter(item => item.severity === "Critical" || item.severity === "High")
            .sort((a, b) => {
                // Sort by severity (Critical first) then by days
                if (a.severity !== b.severity) {
                    return a.severity === "Critical" ? -1 : 1;
                }
                return a.days - b.days;
            });
        setSelectedType({
            type: "All Critical & High Escalations",
            items: criticalHighItems
        });
        setShowModal(true);
    };

    const handleTypeClick = (type, items) => {
        setSelectedType({
            type: type,
            items: items.sort((a, b) => {
                if (a.severity !== b.severity) {
                    return a.severity === "Critical" ? -1 : 1;
                }
                return a.days - b.days;
            })
        });
        setShowModal(true);
    };

    // Modal Component
    const DetailsModal = () => {
        if (!selectedType) return null;

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[80vh] shadow-2xl">
                    {/* Modal Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {selectedType.type}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {selectedType.items.length} items found
                            </p>
                        </div>
                        <button
                            onClick={() => setShowModal(false)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </button>
                    </div>

                    {/* Modal Body */}
                    <div className="p-6 overflow-y-auto max-h-[calc(80vh-8rem)]">
                        <div className="space-y-3">
                            {selectedType.items.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityBadge(item.severity)}`}>
                                                {item.severity}
                                            </span>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </div>
                                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">Type:</span>
                                                <span className="ml-2 text-gray-900 dark:text-white font-medium">
                                                    {item.type}
                                                </span>
                                            </div>
                                            {item.vehicleNumber && (
                                                <div>
                                                    <span className="text-gray-500 dark:text-gray-400">Vehicle:</span>
                                                    <span className="ml-2 text-gray-900 dark:text-white font-medium">
                                                        {item.vehicleNumber}
                                                    </span>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">Driver:</span>
                                                <span className="ml-2 text-gray-900 dark:text-white font-medium">
                                                    {item.driver}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">Due Date:</span>
                                                <span className="ml-2 text-gray-900 dark:text-white font-medium">
                                                    {item.dueDate}
                                                </span>
                                            </div>
                                            <div className="col-span-2">
                                                <span className="text-gray-500 dark:text-gray-400">Days Remaining:</span>
                                                <span className={`ml-2 font-medium ${item.days <= 3 ? 'text-red-600 dark:text-red-400' :
                                                        item.days <= 7 ? 'text-orange-600 dark:text-orange-400' :
                                                            'text-gray-900 dark:text-white'
                                                    }`}>
                                                    {item.days} days
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <Clock className={`w-5 h-5 flex-shrink-0 ${item.days <= 3 ? 'text-red-500' :
                                            item.days <= 7 ? 'text-orange-500' :
                                                'text-gray-400'
                                        }`} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
                        <button
                            onClick={() => setShowModal(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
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
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Critical Alerts</h3>
                </div>
                <div className="space-y-3">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="animate-pulse flex items-center gap-3">
                            <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                            <div className="flex-1">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32 mt-1"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Critical Alerts</h3>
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
        <>
            <div className="bg-white dark:bg-gray-800 rounded-xl pt-5 pl-5 pr-5 pb-2 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                        Critical Alerts
                    </h3>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                        {alerts.reduce((sum, alert) => sum + alert.count, 0)} alerts
                    </span>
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
                                    group
                                `}
                                onClick={() => handleTypeClick(alert.type, alert.items)}
                            >
                                <Icon className={`w-4 h-4 ${iconColorClasses[alert.color]} flex-shrink-0`} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                                        {alert.count} {alert.type.includes('Maintenance') ? 'Vehicles' :
                                            alert.type.includes('License') ? 'Drivers' : 'Escalation'}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                        {alert.description}
                                    </p>
                                </div>
                                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${alert.color === 'red' ? 'bg-red-500' :
                                        alert.color === 'orange' ? 'bg-orange-500' :
                                            'bg-yellow-500'
                                    }`} />
                            </div>
                        );
                    })}
                </div>

                <button
                    className="mt-4 w-full text-center text-xs text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                    onClick={handleViewAll}
                >
                    View All Alerts →
                </button>
            </div>

            {/* Details Modal */}
            {showModal && <DetailsModal />}
        </>
    );
};

export default CriticalAlerts;