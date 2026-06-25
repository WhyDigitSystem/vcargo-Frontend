import { ChevronDown, Download, Mail, Printer, Search, X } from "lucide-react";

export const InvoiceFilters = ({
  filters,
  setFilters,
  customers = [],
  vehicles = [],
  selectedInvoices,
  onBulkAction,
}) => {
  const statusOptions = [
    { id: "all", name: "All Status" },
    { id: "draft", name: "Draft" },
    { id: "pending", name: "Pending" },
    { id: "paid", name: "Paid" },
    { id: "overdue", name: "Overdue" },
    { id: "cancelled", name: "Cancelled" },
  ];

  const dateRangeOptions = [
    { id: "all", name: "All Time" },
    { id: "today", name: "Today" },
    { id: "week", name: "This Week" },
    { id: "month", name: "This Month" },
    { id: "quarter", name: "This Quarter" },
    { id: "year", name: "This Year" },
  ];

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      status: "all",
      customerId: "all",
      vehicleId: "all",
      dateRange: "all",
    });
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== "" && value !== "all"
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search by invoice number, customer, trip..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {filters.search && (
              <button
                onClick={() => handleFilterChange("search", "")}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-0.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                <X className="h-2.5 w-2.5 text-gray-400 dark:text-gray-500" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <FilterSelect
            value={filters.status}
            onChange={(value) => handleFilterChange("status", value)}
            options={statusOptions}
            label="All Status"
          />
          <FilterSelect
            value={filters.customerId}
            onChange={(value) => handleFilterChange("customerId", value)}
            options={customers}
            label="All Customers"
            useName={true}
          />
          <FilterSelect
            value={filters.vehicleId}
            onChange={(value) => handleFilterChange("vehicleId", value)}
            options={vehicles}
            label="All Vehicles"
            useRegistration={true}
          />
          <FilterSelect
            value={filters.dateRange}
            onChange={(value) => handleFilterChange("dateRange", value)}
            options={dateRangeOptions}
            label="All Time"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-500 dark:text-gray-400">Active filters:</span>
            {filters.search && (
              <FilterChip label={`Search: "${filters.search}"`} onRemove={() => handleFilterChange("search", "")} />
            )}
            {filters.status !== "all" && (
              <FilterChip
                label={`Status: ${statusOptions.find((s) => s.id === filters.status)?.name}`}
                onRemove={() => handleFilterChange("status", "all")}
              />
            )}
            {filters.customerId !== "all" && (
              <FilterChip
                label={`Customer: ${customers.find((c) => c.id === filters.customerId)?.name}`}
                onRemove={() => handleFilterChange("customerId", "all")}
              />
            )}
            {filters.vehicleId !== "all" && (
              <FilterChip
                label={`Vehicle: ${vehicles.find((v) => v.id === filters.vehicleId)?.registrationNumber}`}
                onRemove={() => handleFilterChange("vehicleId", "all")}
              />
            )}
            {filters.dateRange !== "all" && (
              <FilterChip
                label={`Date: ${dateRangeOptions.find((d) => d.id === filters.dateRange)?.name}`}
                onRemove={() => handleFilterChange("dateRange", "all")}
              />
            )}
            <button onClick={clearFilters} className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 ml-1">
              Clear all
            </button>
          </div>
        </div>
      )}

      {selectedInvoices.length > 0 && (
        <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-1.5 h-6 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full"></div>
              <div>
                <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  {selectedInvoices.length} invoice(s) selected
                </div>
                <div className="text-xs text-blue-600/70 dark:text-blue-400/70">
                  Total: ₹{selectedInvoices.reduce((sum, id) => {
                    const invoice = selectedInvoices.find((i) => i.id === id);
                    return sum + (invoice?.totalAmount || 0);
                  }, 0).toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onBulkAction("send")}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 font-medium"
              >
                <Mail className="h-3.5 w-3.5" />
                Send
              </button>
              <button
                onClick={() => onBulkAction("export")}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 font-medium"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FilterSelect = ({ value, onChange, options, label, useName = false, useRegistration = false }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs min-w-[120px] hover:border-gray-400 dark:hover:border-gray-500"
    >
      <option value="all" className="text-gray-500 dark:text-gray-400">{label}</option>
      {options?.map((option) => (
        <option key={option.id} value={option.id} className="text-gray-900 dark:text-gray-100">
          {useName ? option.name : useRegistration ? option.registrationNumber : option.name}
        </option>
      ))}
    </select>
    <ChevronDown className="absolute right-2.5 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-400 dark:text-gray-500 pointer-events-none" />
  </div>
);

const FilterChip = ({ label, onRemove }) => (
  <div className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-xs">
    {label}
    <button onClick={onRemove} className="p-0.5 hover:bg-blue-100 dark:hover:bg-blue-800 rounded">
      <X className="h-2.5 w-2.5" />
    </button>
  </div>
);