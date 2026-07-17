// TransporterDashboard.jsx
import { useState } from "react";
import DashboardHeader from "../components/Transporter/Dashboard/DashboardHeader";
import QuickStats from "../components/Transporter/Dashboard/QuickStats";
import FleetUtilization from "../components/Transporter/Dashboard/FleetUtilization";
import QuickActions from "../components/Transporter/Dashboard/QuickActions";
import EscalationSummary from "../components/Transporter/Dashboard/EscalationSummary";
import VehicleEscalation from "../components/Transporter/Dashboard/VehicleEscalation";
import InventoryEscalation from "../components/Transporter/Dashboard/InventoryEscalation";
import FuelConsumption from "../components/Transporter/Dashboard/FuelConsumption";
import CriticalAlerts from "../components/Transporter/Dashboard/CriticalAlerts";
import UpcomingMaintenance from "../components/Transporter/Dashboard/UpcomingMaintenance";
import ViewAllEscalations from "../components/Transporter/Dashboard/ViewAllEscalations";
import RecentActivities from "../components/Transporter/Dashboard/RecentActivities";

const TransporterDashboard = () => {
  const [filterType, setFilterType] = useState("yesterday");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 pt-3">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header - Pass filter props */}
        <DashboardHeader filterType={filterType} setFilterType={setFilterType} />

        {/* Quick Stats - Pass filter props */}
        <QuickStats filterType={filterType} setFilterType={setFilterType} />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
          {/* Left Column - 8 cols */}
          <div className="lg:col-span-8 space-y-4">
            {/* Fleet Utilization and Fuel Consumption side by side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FleetUtilization filterType={filterType} />
              <FuelConsumption filterType={filterType} />
            </div>
            <div>
              <UpcomingMaintenance />
              {/* <InventoryEscalation /> */}
            </div>
          </div>

          {/* Right Column - 4 cols */}
          <div className="lg:col-span-4 space-y-4">
            <QuickActions />
            {/* <EscalationSummary /> */}
            {/* <ViewAllEscalations /> */}
            <VehicleEscalation />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4 pb-6">
          <div className="lg:col-span-8">
            {/* <UpcomingMaintenance /> */}
            <RecentActivities filterType={filterType} />
          </div>
          <div className="lg:col-span-4">
            <CriticalAlerts />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransporterDashboard;