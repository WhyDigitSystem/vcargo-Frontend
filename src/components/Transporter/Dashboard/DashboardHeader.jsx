// components/Transporter/Dashboard/DashboardHeader.jsx
import { Bell, Settings, User, Calendar, ChevronDown } from "lucide-react";

const DashboardHeader = ({ filterType, setFilterType }) => {
    const filters = [
        { label: "Yesterday", value: "yesterday" },
        { label: "Today", value: "today" },
        { label: "This Week", value: "week" },
        { label: "This Month", value: "month" }
    ];

    return (
        <div className="mb-3">
            {/* Top Section: Title and Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                        Dashboard Overview
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    {/* Filter Buttons */}
                    <div className="flex items-center gap-1 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl shadow-sm dark:border-gray-600">
                        {filters.map((filter) => (
                            <button
                                key={filter.value}
                                onClick={() => setFilterType(filter.value)}
                                className={`
                  px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200
                  ${filterType === filter.value
                                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 scale-95"
                                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:scale-105"
                                    }
                  active:scale-95
                `}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHeader;