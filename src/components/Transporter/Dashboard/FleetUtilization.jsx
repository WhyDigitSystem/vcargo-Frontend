// components/Transporter/Dashboard/FleetUtilization.jsx
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import apiClient from "../../../api/apiClient";

const FleetUtilization = ({ filterType = "week" }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalActiveVehicles, setTotalActiveVehicles] = useState(0);
    const orgId = JSON.parse(localStorage.getItem('user'))?.orgId || '';

    // Colors for bars - gradient from blue to purple
    const getBarColor = (value) => {
        if (value >= 80) return "#4f46e5"; // indigo for high
        if (value >= 70) return "#3b82f6"; // blue for medium
        if (value >= 60) return "#60a5fa"; // light blue for medium-low
        return "#93c5fd"; // very light blue for low
    };

    // Format data based on filter type
    const formatChartData = (apiData, type) => {
        if (!apiData || !apiData.tripSummary || apiData.tripSummary.length === 0) {
            // Return empty data if no API data
            if (type === "week" || type === "yesterday" || type === "today") {
                return [
                    { day: "Mon", utilization: 0 },
                    { day: "Tue", utilization: 0 },
                    { day: "Wed", utilization: 0 },
                    { day: "Thu", utilization: 0 },
                    { day: "Fri", utilization: 0 },
                    { day: "Sat", utilization: 0 },
                    { day: "Sun", utilization: 0 },
                ];
            } else if (type === "month") {
                return [
                    { day: "Week 1", utilization: 0 },
                    { day: "Week 2", utilization: 0 },
                    { day: "Week 3", utilization: 0 },
                    { day: "Week 4", utilization: 0 },
                ];
            } else {
                return [
                    { day: "Yesterday", utilization: 0 },
                    { day: "Today", utilization: 0 },
                ];
            }
        }

        if (type === "week" || type === "yesterday" || type === "today") {
            // Week view - use completionPercentage directly
            const dayMap = {
                "Monday": "Mon",
                "Tuesday": "Tue",
                "Wednesday": "Wed",
                "Thursday": "Thu",
                "Friday": "Fri",
                "Saturday": "Sat",
                "Sunday": "Sun"
            };

            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
            const dayData = {};

            // Initialize all days with 0
            days.forEach(day => {
                dayData[day] = 0;
            });

            // Map API data to days
            apiData.tripSummary.forEach(item => {
                const date = new Date(item.tripDate);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                const shortDay = dayMap[dayName] || dayName.slice(0, 3);
                dayData[shortDay] = item.completionPercentage || 0;
            });

            return days.map(day => ({
                day: day,
                utilization: dayData[day] || 0
            }));

        } else if (type === "month") {
            // Month view - use completionPercentage with week numbers
            const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
            const weekData = {};

            // Initialize all weeks with 0
            weeks.forEach(week => {
                weekData[week] = 0;
            });

            // Map API data to weeks
            apiData.tripSummary.forEach(item => {
                const weekKey = `Week ${item.weekNo}`;
                weekData[weekKey] = item.completionPercentage || 0;
            });

            return weeks.map(week => ({
                day: week,
                utilization: weekData[week] || 0
            }));

        } else {
            // Default - week view
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
            const dayData = {};
            days.forEach(day => {
                dayData[day] = 0;
            });

            apiData.tripSummary.forEach(item => {
                const date = new Date(item.tripDate);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                const shortDay = dayName.slice(0, 3);
                dayData[shortDay] = item.completionPercentage || 0;
            });

            return days.map(day => ({
                day: day,
                utilization: dayData[day] || 0
            }));
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Map filter type to API type
                let apiType = "week";
                if (filterType === "month") {
                    apiType = "month";
                } else {
                    apiType = "week";
                }

                const response = await apiClient.get(
                    `/api/dashboard/getTripCompletionDashboard?orgId=${orgId}&type=${apiType}`
                );

                if (response && response.paramObjectsMap && response.paramObjectsMap.dashboard) {
                    const dashboardData = response.paramObjectsMap.dashboard;

                    // Set total active vehicles
                    if (dashboardData.totalActiveVehicles) {
                        setTotalActiveVehicles(dashboardData.totalActiveVehicles);
                    }

                    const formattedData = formatChartData(dashboardData, filterType);
                    setData(formattedData);
                } else {
                    // Empty data
                    setData(formatChartData(null, filterType));
                    setTotalActiveVehicles(0);
                }
            } catch (err) {
                console.error("Error fetching fleet utilization data:", err);
                setError("Failed to load data");
                setData(formatChartData(null, filterType));
                setTotalActiveVehicles(0);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [filterType, orgId]);

    // Calculate average utilization
    const averageUtilization = data.length > 0
        ? Math.round(data.reduce((sum, item) => sum + item.utilization, 0) / data.length)
        : 0;

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Fleet Utilization</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Loading...</p>
                    </div>
                </div>
                <div className="h-48 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Fleet Utilization</h3>
                        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
                    </div>
                </div>
                <div className="h-48 flex items-center justify-center">
                    <button
                        onClick={() => window.location.reload()}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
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
                <div>
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                        Fleet Utilization
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {filterType === "yesterday" ? "Yesterday's" :
                            filterType === "today" ? "Today's" :
                                filterType === "week" ? "This week" : "This month"} utilization trend
                        {totalActiveVehicles > 0 && (
                            <span className="ml-1 text-gray-400">
                                · {totalActiveVehicles} active vehicles
                            </span>
                        )}
                    </p>
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500">
                    {averageUtilization}% avg
                </div>
            </div>
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} barGap={4}>
                        <XAxis
                            dataKey="day"
                            stroke="#94a3b8"
                            fontSize={11}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            stroke="#94a3b8"
                            fontSize={11}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value) => `${value}%`}
                            domain={[0, 100]}
                            ticks={[0, 25, 50, 75, 100]}
                        />
                        <Tooltip
                            formatter={(value) => [`${value}%`, "Utilization"]}
                            contentStyle={{
                                backgroundColor: "white",
                                border: "none",
                                borderRadius: "8px",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                fontSize: "12px",
                            }}
                        />
                        <Bar
                            dataKey="utilization"
                            radius={[2, 2, 0, 0]}
                            maxBarSize={28}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={getBarColor(entry.utilization)} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default FleetUtilization;