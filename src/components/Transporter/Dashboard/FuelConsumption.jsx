// components/Transporter/Dashboard/FuelConsumption.jsx
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area } from "recharts";
import { Fuel } from "lucide-react";

const FuelConsumption = () => {
    const [period, setPeriod] = useState("7days");

    const data = [
        { date: "15 Jul", consumption: 7200 },
        { date: "18 Jul", consumption: 6800 },
        { date: "20 Jul", consumption: 7400 },
        { date: "22 Jul", consumption: 7000 },
        { date: "21 Jul", consumption: 7600 },
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Fuel className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                        Fuel Consumption (L)
                    </h3>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setPeriod("7days")}
                        className={`text-[10px] px-2.5 py-1 rounded-lg font-medium transition ${period === "7days"
                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                            }`}
                    >
                        7 Days
                    </button>
                    <button
                        onClick={() => setPeriod("14days")}
                        className={`text-[10px] px-2.5 py-1 rounded-lg font-medium transition ${period === "14days"
                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                            }`}
                    >
                        14 Days
                    </button>
                    <button
                        onClick={() => setPeriod("30days")}
                        className={`text-[10px] px-2.5 py-1 rounded-lg font-medium transition ${period === "30days"
                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                            }`}
                    >
                        30 Days
                    </button>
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
                            tickFormatter={(value) => `${(value / 1000).toFixed(1)}K`}
                            domain={[6000, 8000]}
                            ticks={[6000, 6500, 7000, 7500, 8000]}
                        />
                        <Tooltip
                            formatter={(value) => [`${value.toLocaleString()} L`, "Fuel"]}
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
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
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