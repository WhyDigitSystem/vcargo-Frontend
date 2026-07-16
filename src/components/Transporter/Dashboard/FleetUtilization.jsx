// components/Transporter/Dashboard/FleetUtilization.jsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const FleetUtilization = () => {
    const data = [
        { day: "Mon", utilization: 75 },
        { day: "Tue", utilization: 82 },
        { day: "Wed", utilization: 78 },
        { day: "Thu", utilization: 85 },
        { day: "Fri", utilization: 90 },
        { day: "Sat", utilization: 68 },
        { day: "Sun", utilization: 55 },
    ];

    // Colors for bars - gradient from blue to purple
    const getBarColor = (value) => {
        if (value >= 80) return "#4f46e5"; // indigo for high
        if (value >= 70) return "#3b82f6"; // blue for medium
        if (value >= 60) return "#60a5fa"; // light blue for medium-low
        return "#93c5fd"; // very light blue for low
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                        Fleet Utilization
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Overall utilization trend
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="text-xs px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium">
                        This Week
                    </button>
                    <button className="text-xs px-2.5 py-1 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition">
                        This Month
                    </button>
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