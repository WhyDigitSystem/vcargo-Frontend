import {
  Calendar,
  Car,
  ChevronDown,
  ChevronUp,
  Edit,
  Eye,
  Filter,
  Fuel,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

export const FuelEntriesList = ({
  entries,
  selectedEntries,
  handleSelectEntry,
  handleViewDetails,
  handleEdit,
  handleDeleteClick,
  fuelTypes,
  getFuelTypeColor,
  getEfficiencyColor,
  isLoading = false,
}) => {
  const [sortConfig, setSortConfig] = useState({
    key: "date",
    direction: "desc",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    vehicle: "",
    driver: "",
    fuelType: "",
    dateRange: { start: "", end: "" },
  });
  const [viewEntry, setViewEntry] = useState(null);

  // Filter and sort entries
  const filteredAndSortedEntries = useMemo(() => {
    let result = [...entries];

    // Apply search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (entry) =>
          entry.vehicle?.toLowerCase().includes(term) ||
          entry.driver?.toLowerCase().includes(term) ||
          entry.station?.toLowerCase().includes(term) ||
          entry.receiptNumber?.toLowerCase().includes(term)
      );
    }

    // Apply filters
    if (filters.vehicle) {
      result = result.filter((entry) => entry.vehicle === filters.vehicle);
    }
    if (filters.driver) {
      result = result.filter((entry) => entry.driver === filters.driver);
    }
    if (filters.fuelType) {
      result = result.filter((entry) => entry.fuelType === filters.fuelType);
    }
    if (filters.dateRange.start) {
      result = result.filter((entry) => entry.date >= filters.dateRange.start);
    }
    if (filters.dateRange.end) {
      result = result.filter((entry) => entry.date <= filters.dateRange.end);
    }

    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === "cost") {
          aValue = a.costValue;
          bValue = b.costValue;
        }
        if (sortConfig.key === "efficiency") {
          aValue = parseFloat(a.efficiency) || 0;
          bValue = parseFloat(b.efficiency) || 0;
        }

        if (aValue < bValue) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [entries, searchTerm, filters, sortConfig]);

  // Get unique values for filter dropdowns
  const uniqueVehicles = useMemo(
    () => [...new Set(entries.map((entry) => entry.vehicle).filter(Boolean))],
    [entries]
  );

  const uniqueDrivers = useMemo(
    () => [...new Set(entries.map((entry) => entry.driver).filter(Boolean))],
    [entries]
  );

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilters({
      vehicle: "",
      driver: "",
      fuelType: "",
      dateRange: { start: "", end: "" },
    });
    setShowFilters(false);
  };

  const hasActiveFilters = searchTerm || filters.vehicle || filters.driver || filters.fuelType || filters.dateRange.start || filters.dateRange.end;

  const SortableHeader = ({ children, sortKey, className = "" }) => (
    <th
      className={`py-3 px-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${className}`}
      onClick={() => handleSort(sortKey)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortConfig.key === sortKey &&
          (sortConfig.direction === "asc" ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          ))}
      </div>
    </th>
  );

  const Info = ({ label, value }) => (
    <div className="space-y-0.5">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-900 dark:text-white">
        {value || "N/A"}
      </p>
    </div>
  );

  const formatIndianNumber = (value) => {
    const num = typeof value === "string" ? parseFloat(value.replace(/[₹,]/g, "")) : value;
    if (isNaN(num)) return "0";
    return num.toLocaleString("en-IN");
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="ml-2.5 text-sm text-gray-600 dark:text-gray-400">
            Loading entries...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Search and Filter Bar */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by vehicle, driver, station..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${showFilters || hasActiveFilters
                  ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Filters 
              {hasActiveFilters && (
                <span className="ml-0.5 px-1.5 py-0.5 bg-blue-600 text-white rounded-full text-[10px]">
                  {Object.values(filters).filter(v => v !== "" && v !== null && v !== undefined).length + (searchTerm ? 1 : 0)}
                </span>
              )}
              {showFilters ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}

            <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
              {filteredAndSortedEntries.length} of {entries.length}
            </span>
          </div>
        </div>

        {/* Advanced Filters - Collapsible */}
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                  <Car className="inline h-3 w-3 mr-1" /> Vehicle
                </label>
                <select
                  value={filters.vehicle}
                  onChange={(e) =>
                    setFilters({ ...filters, vehicle: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Vehicles</option>
                  {uniqueVehicles.map((vehicle) => (
                    <option key={vehicle} value={vehicle}>
                      {vehicle}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                  <User className="inline h-3 w-3 mr-1" /> Driver
                </label>
                <select
                  value={filters.driver}
                  onChange={(e) =>
                    setFilters({ ...filters, driver: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Drivers</option>
                  {uniqueDrivers.map((driver) => (
                    <option key={driver} value={driver}>
                      {driver}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                  <Fuel className="inline h-3 w-3 mr-1" /> Fuel Type
                </label>
                <select
                  value={filters.fuelType}
                  onChange={(e) =>
                    setFilters({ ...filters, fuelType: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Fuel Types</option>
                  {fuelTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                  <Calendar className="inline h-3 w-3 mr-1" /> Date Range
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="date"
                    value={filters.dateRange.start}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        dateRange: { ...filters.dateRange, start: e.target.value },
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="date"
                    value={filters.dateRange.end}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        dateRange: { ...filters.dateRange, end: e.target.value },
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">
                    Active filters:
                  </span>

                  {searchTerm && (
                    <FilterChip
                      label={`Search: "${searchTerm}"`}
                      onRemove={() => setSearchTerm("")}
                    />
                  )}

                  {filters.vehicle && (
                    <FilterChip
                      label={`Vehicle: ${filters.vehicle}`}
                      onRemove={() => setFilters({ ...filters, vehicle: "" })}
                    />
                  )}

                  {filters.driver && (
                    <FilterChip
                      label={`Driver: ${filters.driver}`}
                      onRemove={() => setFilters({ ...filters, driver: "" })}
                    />
                  )}

                  {filters.fuelType && (
                    <FilterChip
                      label={`Fuel: ${fuelTypes.find(t => t.id === filters.fuelType)?.name || filters.fuelType}`}
                      onRemove={() => setFilters({ ...filters, fuelType: "" })}
                    />
                  )}

                  {filters.dateRange.start && (
                    <FilterChip
                      label={`From: ${new Date(filters.dateRange.start).toLocaleDateString()}`}
                      onRemove={() =>
                        setFilters({
                          ...filters,
                          dateRange: { ...filters.dateRange, start: "" },
                        })
                      }
                    />
                  )}

                  {filters.dateRange.end && (
                    <FilterChip
                      label={`To: ${new Date(filters.dateRange.end).toLocaleDateString()}`}
                      onRemove={() =>
                        setFilters({
                          ...filters,
                          dateRange: { ...filters.dateRange, end: "" },
                        })
                      }
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="py-3 px-4 text-left w-10">
                <input
                  type="checkbox"
                  checked={
                    selectedEntries.length ===
                    filteredAndSortedEntries.length &&
                    filteredAndSortedEntries.length > 0
                  }
                  onChange={() => handleSelectEntry("all")}
                  className="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <SortableHeader sortKey="vehicle">Vehicle</SortableHeader>
              <SortableHeader sortKey="driver">Driver</SortableHeader>
              <SortableHeader sortKey="date">Date & Time</SortableHeader>
              <SortableHeader sortKey="quantity">Quantity</SortableHeader>
              <SortableHeader sortKey="cost">Cost</SortableHeader>
              <SortableHeader sortKey="efficiency">Efficiency</SortableHeader>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredAndSortedEntries.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-8 px-4 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                    <Filter className="h-10 w-10 mb-3 opacity-50" />
                    <p className="text-base font-medium mb-1">No entries found</p>
                    <p className="text-sm">
                      {searchTerm || Object.values(filters).some((v) => v)
                        ? "Try adjusting your search or filters"
                        : "No fuel entries available"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredAndSortedEntries.map((entry) => {
                const fuelType = fuelTypes.find((t) => t.id === entry.fuelType);
                const efficiencyValue = parseFloat(entry.efficiency) || 0;

                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedEntries.includes(entry.id)}
                        onChange={() => handleSelectEntry(entry.id)}
                        className="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-1.5 rounded-lg ${getFuelTypeColor(
                            entry.fuelType
                          )}`}
                        >
                          {fuelType?.icon || <Fuel className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-900 dark:text-white">
                            {entry.vehicle}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-0.5">
                            📏 {formatIndianNumber(entry.odometerReading)} km
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-sm text-gray-900 dark:text-white">
                        {entry.driver}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        ⛽ {entry.station}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white">
                          {new Date(entry.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          🕒 {entry.time}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white">
                          {formatIndianNumber(entry.quantity)}{" "}
                          <span className="text-xs">{entry.unit}</span>
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          @ {entry.costPerUnit}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-base text-gray-900 dark:text-white">
                          ₹{formatIndianNumber(entry.costValue)}
                        </p>
                        {efficiencyValue > 0 && (
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {formatIndianNumber(entry.distance)} km travelled
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-0.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${getEfficiencyColor(
                            entry.efficiency
                          )} inline-flex items-center justify-center`}
                        >
                          {entry.efficiency}
                        </span>
                        {efficiencyValue > 0 && (
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 text-center">
                            {entry.distance} km / {entry.quantity} L
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-0.5">
                        <ActionButton
                          onClick={() => setViewEntry(entry)}
                          icon={Eye}
                          color="blue"
                          title="View Details"
                        />
                        <ActionButton
                          onClick={() => handleEdit(entry)}
                          icon={Edit}
                          color="emerald"
                          title="Edit Entry"
                        />
                      </div>
                      {entry.receiptNumber && (
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                          Receipt: {entry.receiptNumber}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* View Entry Modal */}
        {viewEntry && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Fuel className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                      Fuel Entry Details
                    </h2>
                    <p className="text-xs text-gray-500">
                      {viewEntry.vehicle} • {viewEntry.driver}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setViewEntry(null)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  ✕
                </button>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Info label="Date" value={new Date(viewEntry.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })} />
                  <Info label="Time" value={viewEntry.time} />
                  <Info label="Fuel Station" value={viewEntry.station} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Info label="Vehicle" value={viewEntry.vehicle} />
                  <Info label="Driver" value={viewEntry.driver} />
                  <Info label="Fuel Type" value={viewEntry.fuelType} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Info label="Quantity" value={`${formatIndianNumber(viewEntry.quantity)} ${viewEntry.unit}`} />
                  <Info label="Cost per Unit" value={viewEntry.costPerUnit} />
                  <Info label="Total Cost" value={`₹${formatIndianNumber(viewEntry.costValue)}`} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Info label="Odometer Reading" value={`${formatIndianNumber(viewEntry.odometerReading)} km`} />
                  <Info label="Distance Travelled" value={viewEntry.distance ? `${formatIndianNumber(viewEntry.distance)} km` : "N/A"} />
                  <div className="space-y-0.5">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Efficiency</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-sm font-medium ${getEfficiencyColor(viewEntry.efficiency)}`}>
                      {viewEntry.efficiency}
                    </span>
                  </div>
                </div>

                {viewEntry.receiptNumber && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Info label="Receipt Number" value={viewEntry.receiptNumber} />
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-2 px-4 py-2.5 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
                <button
                  onClick={() => setViewEntry(null)}
                  className="px-3 py-1.5 border rounded text-sm dark:text-white"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setViewEntry(null);
                    handleEdit(viewEntry);
                  }}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer with summary */}
      {filteredAndSortedEntries.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {selectedEntries.length > 0 ? (
                <span>
                  {selectedEntries.length} of {filteredAndSortedEntries.length}{" "}
                  entries selected
                </span>
              ) : (
                <span>Showing {filteredAndSortedEntries.length} entries</span>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  Total Cost:{" "}
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  ₹{formatIndianNumber(
                    filteredAndSortedEntries.reduce(
                      (sum, entry) => sum + entry.costValue,
                      0
                    )
                  )}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  Total Quantity:{" "}
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatIndianNumber(
                    filteredAndSortedEntries.reduce(
                      (sum, entry) => sum + entry.quantity,
                      0
                    )
                  )}
                  liters
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ActionButton = ({ onClick, icon: Icon, color, title }) => {
  const colorClasses = {
    blue: "hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20",
    emerald: "hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20",
    red: "hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20",
  };

  return (
    <button
      onClick={onClick}
      className={`p-1.5 text-gray-600 dark:text-gray-400 rounded-lg transition-colors ${colorClasses[color]}`}
      title={title}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
};

const FilterChip = ({ label, onRemove }) => (
  <div className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-xs">
    {label}
    <button
      onClick={onRemove}
      className="p-0.5 hover:bg-blue-100 dark:hover:bg-blue-800 rounded"
    >
      <X className="h-2.5 w-2.5" />
    </button>
  </div>
);