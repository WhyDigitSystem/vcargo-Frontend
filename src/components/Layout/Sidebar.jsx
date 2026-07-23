import { clsx } from "clsx";
import {
  Bell,
  Building,
  Car,
  FileText,
  Fuel,
  FuelIcon,
  Gauge,
  IndianRupee,
  LayoutDashboard,
  Route,
  Settings2,
  User,
  Wrench,
  Users,
  Shield,
  Settings,
  UserCog,
  TriangleAlert
} from "lucide-react";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";

const Sidebar = ({ isAdmin, isTransporter, isIndustry }) => {
  const sidebarOpen = useSelector((state) => state.ui.sidebarOpen);
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const type = user?.type || "";
  const userType = user?.userType || "";

  const isAdminUser = isAdmin || userType === "ADMIN";

  const isTransporterUser = isTransporter || type === "Transporter";
  const isIndustryUser = isIndustry || type === "Industry";

  // Redirect Admin to User Management
  useEffect(() => {
    if (isAdminUser) {
      navigate("/settings/users", { replace: true });
    }
  }, [type, userType, navigate, isAdminUser]);

  // Admin Navigation - ONLY for Admin users
  const adminNavigation = [
    {
      name: "User Management",
      href: "/settings/users",
      icon: Users,
      roles: ["Sadmin", "SuperAdmin", "Admin", "ADMIN"],
      color: "text-purple-500",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
      completed: false,
    }
  ];

  // Essential Fleet Management Navigation - NO User Management
  const transporterNavigation = [
    {
      name: "Dashboard",
      href: "/transporter",
      icon: LayoutDashboard,
      roles: ["Transporter", "FleetManager"],
      color: "text-blue-500",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      completed: false,
    },
    {
      name: "Drivers",
      href: "/drivers",
      icon: User,
      roles: ["Transporter", "FleetManager"],
      color: "text-cyan-500",
      bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
      completed: false,
    },
    {
      name: "Vehicles",
      href: "/vehicles",
      icon: Car,
      roles: ["Transporter", "FleetManager"],
      color: "text-red-500",
      bgColor: "bg-red-100 dark:bg-red-900/30",
      completed: false,
    },
    {
      name: "Customers",
      href: "/customers",
      icon: Building,
      roles: ["Transporter", "FleetManager"],
      color: "text-violet-500",
      bgColor: "bg-violet-100 dark:bg-violet-900/30",
      completed: false,
    },
    {
      name: "Trips",
      href: "/scheduling",
      icon: Route,
      roles: ["Transporter", "FleetManager"],
      color: "text-emerald-500",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
      completed: false,
    },
    {
      name: "Fuel",
      href: "/fuel-management",
      icon: FuelIcon,
      roles: ["Transporter", "FleetManager"],
      color: "text-orange-500",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
      completed: false,
    },
    {
      name: "Tyre",
      href: "/tyre-management",
      icon: Gauge,
      roles: ["Transporter", "FleetManager"],
      color: "text-orange-500",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
      completed: false,
    },
    {
      name: "Maintenance",
      href: "/maintenance",
      icon: Wrench,
      roles: ["Transporter", "FleetManager"],
      color: "text-orange-500",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
      completed: false,
    },
    {
      name: "Invoices",
      href: "/invoice",
      icon: IndianRupee,
      roles: ["Transporter", "FleetManager"],
      color: "text-amber-500",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
      completed: false,
    },
    {
      name: "Escalation",
      href: "/escalation",
      icon: TriangleAlert,
      roles: ["Transporter", "FleetManager"],
      color: "text-amber-500",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
      completed: false,
    },
    {
      name: "Report",
      href: "/reports",
      icon: TriangleAlert,
      roles: ["Transporter", "FleetManager"],
      color: "text-amber-500",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
      completed: false,
    },
    {
      name: "Settings",
      href: "/transporter/settings",
      icon: Settings2,
      roles: ["Transporter", "FleetManager"],
      color: "text-gray-600",
      bgColor: "bg-gray-100 dark:bg-gray-900/30",
      completed: false,
    },
  ];

  // Industry Navigation - NO User Management
  const industryNavigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["Industry"],
      color: "text-blue-500",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      completed: false,
    },
    {
      name: "Vendors",
      href: "/vendor",
      icon: Building,
      roles: ["Industry"],
      color: "text-violet-500",
      bgColor: "bg-violet-100 dark:bg-violet-900/30",
      completed: false,
    },
    {
      name: "Customers",
      href: "/customer",
      icon: Users,
      roles: ["Industry"],
      color: "text-cyan-500",
      bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
      completed: false,
    },
    {
      name: "Routes",
      href: "/route",
      icon: Route,
      roles: ["Industry"],
      color: "text-emerald-500",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
      completed: false,
    },
    {
      name: "Trips",
      href: "/trip",
      icon: Car,
      roles: ["Industry"],
      color: "text-red-500",
      bgColor: "bg-red-100 dark:bg-red-900/30",
      completed: false,
    },
    {
      name: "Vehicles",
      href: "/vehicle",
      icon: Car,
      roles: ["Industry"],
      color: "text-orange-500",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
      completed: false,
    },
    {
      name: "Drivers",
      href: "/driver",
      icon: User,
      roles: ["Industry"],
      color: "text-cyan-500",
      bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
      completed: false,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings2,
      roles: ["Industry"],
      color: "text-gray-600",
      bgColor: "bg-gray-100 dark:bg-gray-900/30",
      completed: false,
    },
  ];

  // Determine which navigation to show
  let navigation = [];
  if (isAdminUser) {
    console.log("Showing Admin Navigation");
    navigation = adminNavigation;
  } else if (isTransporterUser) {
    console.log("Showing Transporter Navigation");
    navigation = transporterNavigation;
  } else if (isIndustryUser) {
    console.log("Showing Industry Navigation");
    navigation = industryNavigation;
  }

  // If admin, only show admin navigation items
  const finalNavigation = isAdminUser ? adminNavigation : navigation;

  return (
    <aside
      className={clsx(
        "bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 transition-all duration-300 h-full",
        sidebarOpen ? "w-56" : "w-20"
      )}
    >
      <nav className="h-full flex flex-col">
        {/* Logo */}
        <div className="flex items-center justify-center gap-1 mb-2 mt-2">
          <div className="w-16 h-16">
            {/* Light mode logo */}
            <img
              src="/vcargo-logo.png"
              alt="Vcargo Logo"
              className="w-full h-full object-contain dark:hidden"
            />

            {/* Dark mode logo with light background */}
            <div className="hidden dark:block w-full h-full bg-white/70 rounded-3xl p-0.2">
              <img
                src="/vcargo-logo-removebg-preview.png"
                alt="Vcargo Logo"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          {sidebarOpen && (
            <div className="text-left">
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Vcargo
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {isAdminUser ? "Admin Panel" : isTransporterUser ? "Smart Fleet Management" : "Fleet Management"}
              </p>
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <div className="flex-1 px-1.5 space-y-0">
          {finalNavigation.map((item) => {
            const Icon = item.icon;
            const isCompleted = item.completed;

            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center border transition-all duration-200 group relative",
                    isActive
                      ? `border-blue-200 dark:border-blue-800 ${item.bgColor} ${item.color}`
                      : `border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white`,
                    sidebarOpen
                      ? "px-2 py-1 rounded-md"
                      : "p-1 justify-center rounded-xl"
                  )
                }
              >
                {isCompleted && (
                  <div className="absolute -top-0.5 -right-0.5">
                    <div className="relative">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                      <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 opacity-75 animate-ping"></div>
                    </div>
                  </div>
                )}

                <div
                  className={clsx(
                    "rounded-md transition-colors duration-200 relative",
                    sidebarOpen
                      ? `${item.bgColor} p-1`
                      : "p-1"
                  )}
                >
                  <div className="flex flex-col items-center justify-center gap-1">
                    <Icon
                      className={clsx(
                        "h-4 w-4 flex-shrink-0 transition-colors duration-200",
                        sidebarOpen
                          ? item.color
                          : item.color
                      )}
                    />
                    {!sidebarOpen && (
                      <span className="text-xs font-medium text-center leading-tight">
                        {item.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Only show text label when sidebar is open */}
                {sidebarOpen && (
                  <div className="ml-2.5 flex-1 min-w-0 flex items-center justify-between">
                    <span className="text-sm font-medium truncate">
                      {item.name}
                    </span>
                    {isCompleted && (
                      <span className="text-[10px] text-green-600 dark:text-green-400 font-medium px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30">
                        Test
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Admin Quick Actions - Only show for Admin users when sidebar is open */}
        {isAdminUser && sidebarOpen && (
          <div className="px-2 py-3 border-t border-gray-100 dark:border-gray-800">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Admin Controls
                </p>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                Manage users, roles, and system settings
              </p>
            </div>
          </div>
        )}

        {/* Beta Version Badge */}
        {sidebarOpen && !isAdminUser && (
          <div className="px-2 py-1 border-t border-gray-100 dark:border-gray-800">
            <div className="flex justify-center">
              <div className="group relative">
                <div className="px-2 py-0.5 text-xs font-medium rounded-full bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30 animate-fade-up animate-duration-500 animate-delay-100 cursor-help">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 animate-pulse"></span>
                    Beta v2.0
                  </span>
                </div>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                  New features in development
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;