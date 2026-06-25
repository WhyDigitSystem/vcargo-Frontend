import { Car, Users, Activity, DollarSign, Map, Calendar } from "lucide-react";

export const FuelAnalytics = ({ vehicles, fuelEntries, drivers }) => {
  const vehicleEfficiencies = vehicles.map(vehicle => {
    const vehicleEntries = fuelEntries.filter(entry => entry.vehicleId === vehicle.id);
    const totalEfficiency = vehicleEntries.reduce((sum, entry) =>
      sum + parseFloat(entry.efficiency.split(' ')[0]), 0
    );
    const avgEfficiency = vehicleEntries.length > 0
      ? (totalEfficiency / vehicleEntries.length).toFixed(2)
      : 0;
    return { ...vehicle, avgEfficiency, entries: vehicleEntries.length };
  });

  const vehicleCosts = vehicles.slice(0, 5).map(vehicle => {
    const vehicleEntries = fuelEntries.filter(entry => entry.vehicleId === vehicle.id);
    const totalCost = vehicleEntries.reduce((sum, entry) =>
      sum + parseFloat(entry.cost.replace('$', '')), 0
    );
    return { ...vehicle, totalCost };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <AnalyticsCard title="Vehicle Efficiency Ranking" icon={Car}>
        <div className="space-y-3">
          {vehicleEfficiencies.map(vehicle => (
            <div key={vehicle.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Car className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-900 dark:text-white">{vehicle.registrationNumber}</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{vehicle.make} {vehicle.model}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-base font-bold ${vehicle.avgEfficiency > 6 ? "text-emerald-600" :
                    vehicle.avgEfficiency > 4 ? "text-amber-600" :
                      "text-red-600"
                  }`}>
                  {vehicle.avgEfficiency} km/l
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{vehicle.entries} refuels</p>
              </div>
            </div>
          ))}
        </div>
      </AnalyticsCard>

      <AnalyticsCard title="Fuel Cost Analysis" icon={DollarSign}>
        <div className="space-y-2.5">
          {vehicleCosts.map(vehicle => {
            const percentage = Math.min((vehicle.totalCost / 5000) * 100, 100);
            return (
              <div key={vehicle.id} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">{vehicle.registrationNumber}</span>
                  <span className="text-gray-600 dark:text-gray-400">${vehicle.totalCost.toFixed(2)}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </AnalyticsCard>

      <AnalyticsCard title="Driver Performance" icon={Users}>
        <div className="space-y-2.5">
          {drivers.map(driver => {
            const driverEntries = fuelEntries.filter(entry => entry.driverId === driver.id);
            const totalEfficiency = driverEntries.reduce((sum, entry) =>
              sum + parseFloat(entry.efficiency.split(' ')[0]), 0
            );
            const avgEfficiency = driverEntries.length > 0
              ? (totalEfficiency / driverEntries.length).toFixed(2)
              : 0;

            return (
              <div key={driver.id} className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Users className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className="font-medium text-sm text-gray-900 dark:text-white">{driver.name}</span>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${avgEfficiency > 6 ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" :
                      avgEfficiency > 4 ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" :
                        "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                    }`}>
                    {avgEfficiency} km/l
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{driverEntries.length} entries</p>
                </div>
              </div>
            );
          })}
        </div>
      </AnalyticsCard>

      <AnalyticsCard title="Monthly Fuel Consumption" icon={Calendar}>
        <div className="space-y-3">
          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, index) => {
            const mockCost = Math.floor(Math.random() * 5000) + 2000;
            return (
              <div key={month} className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400 w-14 text-sm">{month} 2024</span>
                <div className="flex-1 mx-3">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                      style={{ width: `${(mockCost / 7000) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <span className="font-medium text-gray-900 dark:text-white w-20 text-right text-sm">
                  ${mockCost.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </AnalyticsCard>
    </div>
  );
};

const AnalyticsCard = ({ title, icon: Icon, children }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
    <div className="flex items-center gap-2.5 mb-4">
      <div className="p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      </div>
      <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
    </div>
    {children}
  </div>
);