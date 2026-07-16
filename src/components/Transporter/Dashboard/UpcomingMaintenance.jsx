// components/Transporter/Dashboard/UpcomingMaintenance.jsx
import { Calendar, Wrench, Clock } from "lucide-react";

const UpcomingMaintenance = () => {
  const maintenanceItems = [
    {
      vehicle: "TN 09 AB 1234",
      service: "Engine Service",
      date: "16 Jul 2025",
      days: "2 Days",
      priority: "High",
    },
    {
      vehicle: "KA 05 CD 5678",
      service: "Preventive Maintenance",
      date: "18 Jul 2025",
      days: "4 Days",
      priority: "Medium",
    },
    {
      vehicle: "MH 12 EF 9012",
      service: "Clutch Replacement",
      date: "19 Jul 2025",
      days: "5 Days",
      priority: "High",
    },
    {
      vehicle: "AP 39 IJ 6789",
      service: "Brake Inspection",
      date: "20 Jul 2025",
      days: "6 Days",
      priority: "Medium",
    },
    {
      vehicle: "KL 11 KL 2345",
      service: "Tyre Rotation",
      date: "21 Jul 2025",
      days: "7 Days",
      priority: "Low",
    },
  ];

  const priorityColors = {
    High: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800/30",
    Medium: "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800/30",
    Low: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/30",
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20">
            <Wrench className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
            Upcoming Maintenance
          </h3>
        </div>
        <button className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
              <th className="pb-2.5 pr-4 font-medium">Vehicle</th>
              <th className="pb-2.5 pr-4 font-medium">Service</th>
              <th className="pb-2.5 pr-4 font-medium">Date</th>
              <th className="pb-2.5 pr-4 font-medium">Days Left</th>
              <th className="pb-2.5 font-medium">Priority</th>
            </tr>
          </thead>
          <tbody>
            {maintenanceItems.map((item, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 dark:border-gray-700/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors cursor-pointer group"
              >
                <td className="py-2 pr-3 text-sm font-medium text-gray-800 dark:text-white whitespace-nowrap">
                  {item.vehicle}
                </td>
                <td className="py-2 pr-3 text-sm text-gray-600 dark:text-gray-300">
                  {item.service}
                </td>
                <td className="py-2 pr-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                    {item.date}
                  </div>
                </td>
                <td className="py-2 pr-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                    {item.days}
                  </div>
                </td>
                <td className="py-2">
                  <span
                    className={`
                      text-xs px-2.5 py-1 rounded-full font-medium border
                      ${priorityColors[item.priority]}
                    `}
                  >
                    {item.priority}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UpcomingMaintenance;