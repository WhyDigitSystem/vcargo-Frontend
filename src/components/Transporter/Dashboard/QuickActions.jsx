import {
  Plus,
  UserPlus,
  MapPin,
  Fuel,
  Wrench,
  CircleDot,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      icon: Plus,
      label: "Add Vehicle",
      color: "blue",
      path: "/vehicles", // Change to your route
    },
    {
      icon: UserPlus,
      label: "Add Driver",
      color: "green",
      path: "/drivers",
    },
    {
      icon: MapPin,
      label: "New Trip",
      color: "purple",
      path: "/scheduling",
    },
    {
      icon: Fuel,
      label: "Fuel Entry",
      color: "orange",
      path: "/fuel-management",
    },
    {
      icon: Wrench,
      label: "Maintenance",
      color: "red",
      path: "/maintenance",
    },
    {
      icon: CircleDot,
      label: "Tyre Purchase",
      color: "indigo",
      path: "/tyre-management",
    },
  ];

  const colors = {
    blue: {
      icon: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
      hover: "hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10",
    },
    green: {
      icon: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
      hover: "hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/10",
    },
    purple: {
      icon: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
      hover: "hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/10",
    },
    orange: {
      icon: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
      hover: "hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10",
    },
    red: {
      icon: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
      hover: "hover:border-red-400 hover:bg-red-50 dark:hover:bg-red-900/10",
    },
    indigo: {
      icon: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400",
      hover: "hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/10",
    },
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white">
          Quick Actions
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Frequently used shortcuts
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 p-3">
        {actions.map((action, index) => {
          const Icon = action.icon;

          return (
            <button
              key={index}
              onClick={() => navigate(action.path)}
              className={`
                group
                flex items-center gap-2
                px-3 py-2.5
                rounded-lg
                border border-gray-200
                dark:border-gray-700
                bg-white dark:bg-gray-800
                transition-all duration-200
                hover:shadow-md
                hover:-translate-y-0.5
                ${colors[action.color].hover}
              `}
            >
              <div
                className={`
                  h-9 w-9
                  rounded-lg
                  flex items-center justify-center
                  transition-transform duration-200
                  group-hover:scale-105
                  ${colors[action.color].icon}
                `}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="text-left">
                <p className="text-sm font-medium text-gray-800 dark:text-white leading-tight">
                  {action.label}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Open
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;