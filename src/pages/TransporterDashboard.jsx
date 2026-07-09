import { useState } from "react";
import QuickStats from "../components/Transporter/Dashboard/QuickStats";
import RecentActivities from "../components/Transporter/Dashboard/RecentActivities";
import DashboardHighlights from "../components/Transporter/Dashboard/DashboardHighlights";

const TransporterDashboard = () => {
  const [filterType, setFilterType] = useState("yesterday");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 pt-2">
      <div className="max-w-7xl mx-auto px-4">
        <QuickStats
          filterType={filterType}
          setFilterType={setFilterType}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
          <RecentActivities filterType={filterType} />
          <DashboardHighlights filterType={filterType} />
        </div>
      </div>
    </div>
  );
};

export default TransporterDashboard;