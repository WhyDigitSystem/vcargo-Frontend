import {
  AlertCircle,
  AlertTriangle,
  Battery,
  Car,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  Edit,
  Eye,
  Gauge,
  Layers,
  RefreshCw,
  Search,
  Shield,
  Thermometer,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Filter
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";

export const TyreList = ({
  tyres,
  onEdit,
  onDelete,
  selectedEntries,
  onSelectEntry,
  onViewDetails,
  onBulkAction,
  isLoading = false,
}) => {
  const [sortConfig, setSortConfig] = useState({
    key: "purchaseDate",
    direction: "desc",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    condition: "",
    vehicle: "",
    minTread: "",
    maxTread: "",
  });
  const [viewTyre, setViewTyre] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters, sortConfig]);

  // Filter and sort tyres
  const filteredAndSortedTyres = useMemo(() => {
    let result = [...tyres];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (tyre) =>
          (tyre.serialNumber?.toLowerCase() || "").includes(term) ||
          (tyre.brand?.toLowerCase() || "").includes(term) ||
          (tyre.model?.toLowerCase() || "").includes(term) ||
          (tyre.vehicle?.toLowerCase() || "").includes(term)
      );
    }

    if (filters.status) {
      result = result.filter(
        (tyre) => tyre.status?.toLowerCase() === filters.status.toLowerCase()
      );
    }
    if (filters.condition) {
      result = result.filter(
        (tyre) => tyre.condition?.toLowerCase() === filters.condition.toLowerCase()
      );
    }
    if (filters.vehicle) {
      result = result.filter((tyre) => tyre.vehicle === filters.vehicle);
    }
    if (filters.minTread) {
      result = result.filter(
        (tyre) => (tyre.treadDepth || 0) >= parseFloat(filters.minTread)
      );
    }
    if (filters.maxTread) {
      result = result.filter(
        (tyre) => (tyre.treadDepth || 0) <= parseFloat(filters.maxTread)
      );
    }

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === "condition") {
          const conditionOrder = { critical: 0, poor: 1, fair: 2, good: 3 };
          aValue = conditionOrder[a.condition?.toLowerCase()] || 4;
          bValue = conditionOrder[b.condition?.toLowerCase()] || 4;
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
  }, [tyres, searchTerm, filters, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedTyres.length / ITEMS_PER_PAGE);

  const paginatedTyres = filteredAndSortedTyres.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const uniqueVehicles = useMemo(
    () => [...new Set(tyres.map((t) => t.vehicle).filter(Boolean))],
    [tyres]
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
      search: "",
      status: "all",
      vehicleId: "all",
      position: "all",
      condition: "all",
      dateRange: "all",
      fromDate: "",
      toDate: "",
    });
  };

  const getTreadDepthColor = (treadDepth) => {
    if (treadDepth >= 80) return "text-emerald-600 dark:text-emerald-400";
    if (treadDepth >= 50) return "text-yellow-600 dark:text-yellow-400";
    if (treadDepth >= 30) return "text-orange-600 dark:text-orange-400";
    return "text-red-600 dark:text-red-400";
  };

  const getAgeWarning = (ageMonths) => {
    if (ageMonths >= 60) return { color: "text-red-600", icon: AlertCircle, text: "Replace soon" };
    if (ageMonths >= 48) return { color: "text-orange-600", icon: AlertCircle, text: "Monitor closely" };
    return null;
  };

  const hasActiveFilters = searchTerm ||
    filters.status ||
    filters.condition ||
    filters.vehicle ||
    filters.minTread ||
    filters.maxTread;

  const SortableHeader = ({ children, sortKey, className = "" }) => (
    <button
      onClick={() => handleSort(sortKey)}
      className={`flex items-center gap-0.5 text-xs font-semibold uppercase tracking-wider hover:text-gray-900 dark:hover:text-white transition-colors ${className}`}
    >
      {children}
      {sortConfig.key === sortKey &&
        (sortConfig.direction === "asc" ? (
          <ChevronUp className="h-2.5 w-2.5" />
        ) : (
          <ChevronDown className="h-2.5 w-2.5" />
        ))}
    </button>
  );

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400 mb-3" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Loading tyres...
          </span>
        </div>
      </div>
    );
  }

  const FilterChip = ({ label, onRemove }) => (
    <div className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-[10px]">
      {label}
      <button
        onClick={onRemove}
        className="p-0.5 hover:bg-blue-100 dark:hover:bg-blue-800 rounded"
      >
        <X className="h-2.5 w-2.5" />
      </button>
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header with Filters */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        {/* Search and Filters */}
        <div className="space-y-2.5">
          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search tyres by serial, brand, vehicle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm rounded-lg transition-colors whitespace-nowrap ${showFilters || hasActiveFilters
                  ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
              >
                <Filter className="h-3.5 w-3.5" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-0.5 px-1.5 py-0.5 bg-blue-600 text-white rounded-full text-[10px] min-w-[18px] text-center">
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
                  className="inline-flex items-center gap-0.5 px-2 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters - Collapsible */}
          {showFilters && (
            <div className="pt-2.5 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Status</option>
                  {["New", "Used", "Damaged", "Replaced"].map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>

                <select
                  value={filters.condition}
                  onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
                  className="px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Conditions</option>
                  {["Critical", "Poor", "Fair", "Good"].map((cond) => (
                    <option key={cond} value={cond}>{cond}</option>
                  ))}
                </select>

                <select
                  value={filters.vehicle}
                  onChange={(e) => setFilters({ ...filters, vehicle: e.target.value })}
                  className="px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Vehicles</option>
                  {uniqueVehicles.map((vehicle) => (
                    <option key={vehicle} value={vehicle}>{vehicle}</option>
                  ))}
                  <option value="Unassigned">Unassigned</option>
                </select>

                <div className="flex gap-1.5">
                  <input
                    type="number"
                    placeholder="Min %"
                    value={filters.minTread}
                    onChange={(e) => setFilters({ ...filters, minTread: e.target.value })}
                    className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                    max="100"
                  />
                  <input
                    type="number"
                    placeholder="Max %"
                    value={filters.maxTread}
                    onChange={(e) => setFilters({ ...filters, maxTread: e.target.value })}
                    className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                    max="100"
                  />
                </div>

                <button
                  onClick={clearFilters}
                  className="px-2.5 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Clear All
                </button>
              </div>

              {/* Active Filter Chips */}
              {hasActiveFilters && (
                <div className="mt-2.5 pt-2.5 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 mr-0.5">
                      Active filters:
                    </span>

                    {searchTerm && (
                      <FilterChip
                        label={`Search: "${searchTerm}"`}
                        onRemove={() => setSearchTerm("")}
                      />
                    )}

                    {filters.status && (
                      <FilterChip
                        label={`Status: ${filters.status}`}
                        onRemove={() => setFilters({ ...filters, status: "" })}
                      />
                    )}

                    {filters.condition && (
                      <FilterChip
                        label={`Condition: ${filters.condition}`}
                        onRemove={() => setFilters({ ...filters, condition: "" })}
                      />
                    )}

                    {filters.vehicle && (
                      <FilterChip
                        label={`Vehicle: ${filters.vehicle}`}
                        onRemove={() => setFilters({ ...filters, vehicle: "" })}
                      />
                    )}

                    {filters.minTread && (
                      <FilterChip
                        label={`Min: ${filters.minTread}%`}
                        onRemove={() => setFilters({ ...filters, minTread: "" })}
                      />
                    )}

                    {filters.maxTread && (
                      <FilterChip
                        label={`Max: ${filters.maxTread}%`}
                        onRemove={() => setFilters({ ...filters, maxTread: "" })}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table Header - Desktop */}
      <div className="hidden lg:grid grid-cols-12 gap-3 px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="col-span-5">
          <SortableHeader sortKey="serialNumber">Tyre Details</SortableHeader>
        </div>
        <div className="col-span-1">
          <SortableHeader sortKey="condition">Condition</SortableHeader>
        </div>
        <div className="col-span-1">
          <SortableHeader sortKey="pressure">Pressure</SortableHeader>
        </div>
        <div className="col-span-1">
          <SortableHeader sortKey="treadDepth">Tread</SortableHeader>
        </div>
        <div className="col-span-1">
          <SortableHeader sortKey="ageMonths">Age</SortableHeader>
        </div>
        <div className="col-span-1">
          <SortableHeader sortKey="odometerReading">Odometer</SortableHeader>
        </div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {/* Tyres List */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {filteredAndSortedTyres.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <div className="mx-auto w-12 h-12 text-gray-400 dark:text-gray-500 mb-3">
              <Layers className="w-full h-full" />
            </div>
            <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">
              No tyres found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {searchTerm || Object.values(filters).some((v) => v)
                ? "Try adjusting your search or filters"
                : "Add your first tyre to get started"}
            </p>
          </div>
        ) : (
          paginatedTyres.map((tyre) => {
            const conditionBadge = getConditionBadge(tyre.condition);
            const ConditionIcon = conditionBadge.icon;
            const pressureStatus = getPressureStatus(tyre.pressure, tyre.recommendedPressure);
            const ageWarning = getAgeWarning(tyre.ageMonths);
            const treadColor = getTreadDepthColor(tyre.treadDepth);

            return (
              <div
                key={tyre.id}
                className={`p-3 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors ${selectedEntries.includes(tyre.id)
                  ? "bg-blue-50 dark:bg-blue-900/20 border-l-2 border-blue-500"
                  : ""
                  }`}
              >
                {/* Mobile Layout */}
                <div className="lg:hidden space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2.5">

                      <div className={`p-2 rounded-lg ${conditionBadge.color}`}>
                        <ConditionIcon className="h-4 w-4" />
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <h4 className="font-semibold text-sm text-gray-900 dark:text-white">
                            {tyre.serialNumber || "N/A"}
                          </h4>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${getStatusColor(tyre.status)}`}>
                            {tyre.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-0.5">
                          {tyre.brand} {tyre.model} • {tyre.size}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-0.5">
                            <Car className="h-3 w-3" />
                            {tyre.vehicle || "Unassigned"}
                          </span>
                          <span>•</span>
                          <span>{tyre.position}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Condition</div>
                      <div className="flex items-center gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${getConditionColor(tyre.condition)}`} />
                        <span className="text-sm font-medium dark:text-white">{tyre.condition}</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Pressure</div>
                      <div className="flex items-center gap-0.5">
                        <Thermometer className={`h-3.5 w-3.5 ${getPressureColor(pressureStatus)}`} />
                        <span className={`text-sm font-medium ${getPressureColor(pressureStatus)}`}>
                          {tyre.pressure || 0} PSI
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Tread Depth</div>
                      <div className="flex items-center gap-0.5">
                        <Battery className={`h-3.5 w-3.5 ${treadColor}`} />
                        <span className={`text-sm font-medium ${treadColor}`}>
                          {tyre.treadDepth || 0}%
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Age</div>
                      <div className="flex items-center gap-0.5">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-sm font-medium">{tyre.ageMonths || 0}m</span>
                        {ageWarning && (
                          <AlertCircle className={`h-3 w-3 ml-0.5 ${ageWarning.color}`} title={ageWarning.text} />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-0.5">
                        <Gauge className="h-3 w-3" />
                        {tyre.odometerReading?.toLocaleString() || 0} km
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setViewTyre(tyre)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onEdit?.(tyre)}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg"
                        title="Edit"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden lg:grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-5">
                    <div className="flex items-center gap-2.5">

                      <div className={`p-1.5 rounded-lg ${conditionBadge.color}`}>
                        <ConditionIcon className="h-3.5 w-3.5" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                            {tyre.serialNumber || "N/A"}
                          </h4>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${getStatusColor(tyre.status)}`}>
                            {tyre.status}
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                            {tyre.brand} {tyre.model} • {tyre.size}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-0.5">
                              <Car className="h-3 w-3" />
                              {tyre.vehicle || "Unassigned"}
                            </span>
                            <span>•</span>
                            <span>Position: {tyre.position}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${getConditionColor(tyre.condition)}`} />
                      <span className="text-sm">{tyre.condition}</span>
                    </div>
                  </div>

                  <div className="col-span-1">
                    <div className="flex items-center gap-0.5">
                      <Thermometer className={`h-3.5 w-3.5 ${getPressureColor(pressureStatus)}`} />
                      <div>
                        <div className={`text-sm font-medium ${getPressureColor(pressureStatus)}`}>
                          {tyre.pressure || 0} PSI
                        </div>
                        {tyre.recommendedPressure && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Rec: {tyre.recommendedPressure} PSI
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1">
                    <div className="flex items-center gap-0.5">
                      <Battery className={`h-3.5 w-3.5 ${treadColor}`} />
                      <div className={`text-sm font-medium ${treadColor}`}>
                        {tyre.treadDepth || 0}%
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1">
                    <div className="flex items-center gap-0.5">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium">{tyre.ageMonths || 0}m</div>
                        {ageWarning && (
                          <div className="text-xs text-red-500 dark:text-red-400 flex items-center gap-0.5">
                            <AlertCircle className="h-2.5 w-2.5" />
                            {ageWarning.text}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {tyre.odometerReading?.toLocaleString() || 0} km
                    </div>
                  </div>

                  <div className="col-span-2">
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        onClick={() => setViewTyre(tyre)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onEdit?.(tyre)}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg"
                        title="Edit"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer with Statistics */}
      {filteredAndSortedTyres.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="px-4 py-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing {filteredAndSortedTyres.length} tyre{filteredAndSortedTyres.length !== 1 ? "s" : ""}
                {selectedEntries.length > 0 && ` • ${selectedEntries.length} selected`}
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Good</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Fair</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Poor</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Critical</span>
                  </div>
                </div>

                <div className="hidden lg:block">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      Avg Tread: {Math.round(
                        filteredAndSortedTyres.reduce((sum, t) => sum + (t.treadDepth || 0), 0) /
                        filteredAndSortedTyres.length
                      )}%
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      Critical: {filteredAndSortedTyres.filter((t) => t.condition?.toLowerCase() === "critical").length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </span>

          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 border rounded-lg disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, currentPage - 2), Math.min(totalPages, currentPage + 1))
              .map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-2.5 py-0.5 rounded-lg text-sm border ${currentPage === page
                    ? "bg-blue-600 text-white"
                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                >
                  {page}
                </button>
              ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 border rounded-lg disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* View Tyre Modal */}
      {viewTyre && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <Car className="h-4.5 w-4.5 text-gray-700 dark:text-gray-300" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                    Tyre Details
                  </h2>
                  <p className="text-xs text-gray-500">{viewTyre.serialNumber || "N/A"}</p>
                </div>
              </div>
              <button
                onClick={() => setViewTyre(null)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Info label="Brand" value={viewTyre.brand} />
                <Info label="Model" value={viewTyre.model} />
                <Info label="Size" value={viewTyre.size} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Info label="Vehicle" value={viewTyre.vehicle || "Unassigned"} />
                <Info label="Position" value={viewTyre.position} />
                <Info label="Status" value={viewTyre.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Info label="Condition" value={viewTyre.condition} />
                <Info label="Tread Depth" value={`${viewTyre.treadDepth || 0}%`} />
                <Info label="Pressure" value={`${viewTyre.pressure || 0} PSI`} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Info label="Age" value={`${viewTyre.ageMonths || 0} months`} />
                <Info label="Odometer" value={`${viewTyre.odometerReading?.toLocaleString() || 0} km`} />
                <Info label="Purchase Date" value={formatDate(viewTyre.purchaseDate)} />
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 px-4 py-2.5 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
              <button
                onClick={() => setViewTyre(null)}
                className="px-3 py-1.5 border rounded text-sm dark:text-white"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setViewTyre(null);
                  onEdit?.(viewTyre);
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
  );
};

const Info = ({ label, value }) => (
  <div className="space-y-0.5">
    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    <p className="text-sm font-medium text-gray-900 dark:text-white">{value || "N/A"}</p>
  </div>
);

// Helper functions
const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "new": return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
    case "used": return "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300";
    case "damaged": return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
    case "replaced": return "bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300";
  }
};

const getConditionBadge = (condition) => {
  switch (condition?.toLowerCase()) {
    case "critical": return { color: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300", icon: AlertTriangle, text: "Critical" };
    case "poor": return { color: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300", icon: AlertTriangle, text: "Poor" };
    case "fair": return { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300", icon: Clock, text: "Fair" };
    case "good": return { color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300", icon: CheckCircle, text: "Good" };
    default: return { color: "bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300", icon: Shield, text: "Unknown" };
  }
};

const getPressureStatus = (pressure, recommendedPressure) => {
  if (!pressure || !recommendedPressure) return "unknown";
  const diff = Math.abs(pressure - recommendedPressure);
  if (diff > 15) return "critical";
  if (diff > 8) return "low";
  return "normal";
};

const getPressureColor = (status) => {
  switch (status) {
    case "critical": return "text-red-600 dark:text-red-400";
    case "low": return "text-amber-600 dark:text-amber-400";
    case "normal": return "text-emerald-600 dark:text-emerald-400";
    default: return "text-gray-600 dark:text-gray-400";
  }
};

const getConditionColor = (condition) => {
  switch (condition?.toLowerCase()) {
    case "critical": return "bg-red-500";
    case "poor": return "bg-orange-500";
    case "fair": return "bg-yellow-500";
    case "good": return "bg-emerald-500";
    default: return "bg-gray-500";
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch (e) {
    return dateString;
  }
};
