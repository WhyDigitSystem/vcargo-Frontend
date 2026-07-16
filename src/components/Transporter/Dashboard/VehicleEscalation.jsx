// components/Transporter/Dashboard/VehicleEscalation.jsx
import { Car } from "lucide-react";

const VehicleEscalation = () => {
  const data = [
    { level: "Critical", count: 4, color: "bg-red-500" },
    { level: "High", count: 8, color: "bg-orange-500" },
    { level: "Medium", count: 12, color: "bg-yellow-500" },
    { level: "Low", count: 5, color: "bg-green-500" },
  ];

  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Car className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
          Vehicle Escalation
        </h3>
      </div>
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {item.level}
              </span>
              <span className="text-sm font-medium text-gray-800 dark:text-white">
                {item.count}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className={`${item.color} h-2 rounded-full transition-all duration-500`}
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VehicleEscalation;