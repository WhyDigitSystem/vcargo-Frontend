// components/Transporter/Dashboard/EscalationSummary.jsx
import { AlertTriangle } from "lucide-react";

const EscalationSummary = () => {
  const escalations = [
    { type: "Critical", count: 12, color: "red" },
    { type: "High", count: 18, color: "orange" },
    { type: "Medium", count: 24, color: "yellow" },
    { type: "Low", count: 10, color: "green" },
  ];

  const colorClasses = {
    red: "bg-red-100 text-red-700",
    orange: "bg-orange-100 text-orange-700",
    yellow: "bg-yellow-100 text-yellow-700",
    green: "bg-green-100 text-green-700",
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
          Escalation Summary
        </h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Across all escalation types
        </span>
      </div>
      <div className="space-y-3">
        {escalations.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${item.color === "red" ? "bg-red-500" : 
                item.color === "orange" ? "bg-orange-500" : 
                item.color === "yellow" ? "bg-yellow-500" : "bg-green-500"}`} />
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {item.type}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-800 dark:text-white">
                {item.count}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${colorClasses[item.color]}`}>
                {item.count} issues
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EscalationSummary;