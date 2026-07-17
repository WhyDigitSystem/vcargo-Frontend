// components/Transporter/Dashboard/FuelConsumption.jsx
import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area } from "recharts";
import { Fuel } from "lucide-react";
import apiClient from "../../../api/apiClient";

const FuelConsumption = ({ filterType }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const orgId = JSON.parse(localStorage.getItem('user'))?.orgId || '';

    // Format data based on filter type
    const formatChartData = (apiData, type) => {
        if (!apiData || !apiData.fuelSummary || apiData.fuelSummary.length === 0) {
            // Return empty data if no API data
            if (type === "week" || type === "yesterday" || type === "today") {
                return [
                    { date: "Mon", consumption: 0 },
                    { date: "Tue", consumption: 0 },
                    { date: "Wed", consumption: 0 },
                    { date: "Thu", consumption: 0 },
                    { date: "Fri", consumption: 0 },
                    { date: "Sat", consumption: 0 },
                    { date: "Sun", consumption: 0 },
                ];
            } else {
                return [
                    { date: "Week 1", consumption: 0 },
                    { date: "Week 2", consumption: 0 },
                    { date: "Week 3", consumption: 0 },
                    { date: "Week 4", consumption: 0 },
                ];
            }
        }

        if (type === "week" || type === "yesterday" || type === "today") {
            // For week view, show daily data
            const weeklyData = apiData.fuelSummary;
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

            // If we have weekly total, distribute it across days
            if (weeklyData.length === 1) {
                const total = weeklyData[0].amount || 0;
                const baseValue = Math.round(total / 7);
                return days.map((day, index) => ({
                    date: day,
                    consumption: Math.round(baseValue + (Math.random() * 200 - 100))
                }));
            }

            // If we have daily data
            return days.map(day => {
                const found = weeklyData.find(item => item.day === day);
                return {
                    date: day,
                    consumption: found ? found.amount : 0
                };
            });

        } else if (type === "month") {
            // Month view - show weekly data
            const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
            const weekMap = {};

            apiData.fuelSummary.forEach(item => {
                if (item.week) {
                    weekMap[item.week] = item.amount;
                }
            });

            return weeks.map(week => ({
                date: week,
                consumption: weekMap[week] || 0
            }));

        } else {
            // Default - week view
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
            return days.map(day => ({
                date: day,
                consumption: 0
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
                    `/api/dashboard/getFuelSummaryDashboard?orgId=${orgId}&type=${apiType}`
                );

                if (response && response.paramObjectsMap && response.paramObjectsMap.dashboard) {
                    const apiData = response.paramObjectsMap.dashboard;
                    const formattedData = formatChartData(apiData, filterType);
                    setData(formattedData);
                } else {
                    setData(formatChartData(null, filterType));
                }
            } catch (err) {
                console.error("Error fetching fuel consumption data:", err);
                setError("Failed to load data");
                setData(formatChartData(null, filterType));
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [filterType, orgId]);

    // Calculate total and average
    const totalConsumption = data.reduce((sum, item) => sum + item.consumption, 0);
    const averageConsumption = data.length > 0 ? Math.round(totalConsumption / data.length) : 0;

    // Get period label
    const getPeriodLabel = () => {
        switch (filterType) {
            case "yesterday":
                return "Yesterday's";
            case "today":
                return "Today's";
            case "week":
                return "This week's";
            case "month":
                return "This month's";
            default:
                return "Weekly";
        }
    };

    // Format currency in Indian Rupees
    const formatCurrency = (value) => {
        if (value >= 100000) {
            return `₹${(value / 100000).toFixed(1)}L`;
        } else if (value >= 1000) {
            return `₹${(value / 1000).toFixed(1)}K`;
        }
        return `₹${value}`;
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Fuel className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                            Fuel Consumption
                        </h3>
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
                    <div className="flex items-center gap-2">
                        <Fuel className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                            Fuel Consumption
                        </h3>
                    </div>
                </div>
                <div className="h-48 flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Determine max value for YAxis domain
    const maxValue = Math.max(...data.map(item => item.consumption), 100);
    const yAxisMax = Math.ceil(maxValue / 500) * 500 + 500;

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-green-50 dark:bg-green-900/20">
                        <Fuel className="w-4 h-4 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                            Fuel Consumption
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            {getPeriodLabel()} · ₹{totalConsumption.toLocaleString()} total · ₹{averageConsumption.toLocaleString()} avg
                        </p>
                    </div>
                </div>
            </div>
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <XAxis
                            dataKey="date"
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
                            tickFormatter={(value) => formatCurrency(value)}
                            domain={[0, yAxisMax]}
                        />
                        <Tooltip
                            formatter={(value) => [`₹${value.toLocaleString()}`, "Fuel Cost"]}
                            labelFormatter={(label) => `${label}`}
                            contentStyle={{
                                backgroundColor: "white",
                                border: "none",
                                borderRadius: "8px",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                fontSize: "12px",
                            }}
                        />
                        <defs>
                            <linearGradient id="fuelGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="monotone"
                            dataKey="consumption"
                            stroke="#22c55e"
                            strokeWidth={2}
                            fill="url(#fuelGradient)"
                        />
                        <Line
                            type="monotone"
                            dataKey="consumption"
                            stroke="#22c55e"
                            strokeWidth={2}
                            dot={{ fill: "#22c55e", r: 3 }}
                            activeDot={{ r: 5 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default FuelConsumption;