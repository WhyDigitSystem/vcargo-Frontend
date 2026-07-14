import React, { useMemo, useState, useEffect } from 'react';
import {
    Search,
    Filter,
    ChevronDown,
    ChevronUp,
    X,
    AlertTriangle,
    Car,
    User,
    Calendar,
    Phone,
    Eye,
    Edit,
    Trash2,
    MoreVertical,
    CheckCircle,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    MapPin,
    AlertOctagon,
    AlertTriangle as AlertIcon,
    Info,
    Bell,
    RefreshCw,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';

export const EscalationList = ({
    entries: propEntries = null,
    selectedEntries = [],
    handleSelectEntry = () => { },
    handleViewDetails = () => { },
    handleEdit = () => { },
    handleDeleteClick = () => { },
    isLoading: propIsLoading = false,
}) => {
    const [sortConfig, setSortConfig] = useState({
        key: 'daysOverdue',
        direction: 'desc',
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        status: '',
        severity: '',
        location: '',
        dateRange: { start: '', end: '' },
    });
    const [viewEntry, setViewEntry] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTab, setActiveTab] = useState('all');
    const [entries, setEntries] = useState([]);
    const [isLoading, setIsLoading] = useState(propIsLoading);
    const [apiStats, setApiStats] = useState(null);
    const itemsPerPage = 10;

    // Fetch data from API
    useEffect(() => {
        const fetchData = async () => {
            // If entries are provided as props, use them
            if (propEntries && propEntries.length > 0) {
                setEntries(propEntries);
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const orgId = JSON.parse(localStorage.getItem('user'))?.orgId || '';
                const response = await apiClient.get(
                    `/api/dashboard/getEscalationDashboard`,
                    {
                        params: { orgId }
                    }
                );

                const data = response;

                if (data) {
                    const dashboard = data.paramObjectsMap.dashboard;

                    // Set API stats
                    setApiStats(dashboard.summary);

                    const mappedEntries = dashboard.escalations.map((item, index) => {
                        // Calculate days overdue (positive means overdue, negative means future)
                        let daysOverdue = 0;
                        if (item.dueDate) {
                            const dueDate = new Date(item.dueDate);
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const diffTime = dueDate.getTime() - today.getTime();
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                            // If due date is in the past, days are overdue (positive)
                            // If due date is in the future, days are remaining (negative)
                            daysOverdue = diffDays < 0 ? Math.abs(diffDays) : -diffDays;
                        }

                        // Format status for display
                        let displayStatus = item.status || '';
                        if (displayStatus !== '') {
                            // Convert to proper case for display
                            displayStatus = displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1).toLowerCase();
                        }

                        return {
                            id: index + 1,
                            type: item.type ?? "",
                            description: item.type ?? "",
                            vehicleNumber: item.vehicleNumber || "",
                            vehicleModel: "",
                            driverName: item.driver || "-",
                            phone: "",
                            status: displayStatus,
                            severity: item.severity || "Unknown",
                            daysOverdue: daysOverdue,
                            date: item.dueDate,
                            location: item.vehicleNumber
                                ? item.vehicleNumber.split("-")[0]
                                : "-",
                            raw: item,
                        };
                    });

                    setEntries(mappedEntries);
                } else {
                    // If API returns error, use fallback data
                    setEntries([]);
                }
            } catch (error) {
                console.error('Error fetching escalation data:', error);
                setEntries([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [propEntries]);

    // Calculate stats from entries or use API stats
    const stats = useMemo(() => {
        if (apiStats) {
            return {
                total: apiStats.total || entries.length,
                critical: apiStats.critical || 0,
                high: apiStats.high || 0,
                medium: apiStats.medium || 0,
                low: apiStats.low || 0,
            };
        }

        const total = entries.length;
        const critical = entries.filter(e => e.severity === 'Critical').length;
        const high = entries.filter(e => e.severity === 'High').length;
        const medium = entries.filter(e => e.severity === 'Medium').length;
        const low = entries.filter(e => e.severity === 'Low' || e.severity === 'Unknown').length;

        return { total, critical, high, medium, low };
    }, [entries, apiStats]);

    // Get unique values for filter dropdowns
    const uniqueStatuses = useMemo(
        () => [...new Set(entries.map((entry) => entry.status).filter(Boolean))],
        [entries]
    );

    const uniqueSeverities = useMemo(
        () => [...new Set(entries.map((entry) => entry.severity).filter(Boolean))],
        [entries]
    );

    const uniqueLocations = useMemo(
        () => [...new Set(entries.map((entry) => entry.location).filter(Boolean))],
        [entries]
    );

    // Filter and sort entries
    const filteredAndSortedEntries = useMemo(() => {
        let result = [...entries];

        // Apply tab filter
        if (activeTab === 'critical') {
            result = result.filter((entry) => entry.severity === 'Critical');
        } else if (activeTab === 'high') {
            result = result.filter((entry) => entry.severity === 'High');
        } else if (activeTab === 'medium') {
            result = result.filter((entry) => entry.severity === 'Medium');
        } else if (activeTab === 'low') {
            result = result.filter((entry) => entry.severity === 'Low' || entry.severity === 'Unknown');
        }

        // Apply search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(
                (entry) =>
                    entry.type?.toLowerCase().includes(term) ||
                    entry.vehicleNumber?.toLowerCase().includes(term) ||
                    entry.driverName?.toLowerCase().includes(term) ||
                    entry.vehicleModel?.toLowerCase().includes(term)
            );
        }

        // Apply filters
        if (filters.status) {
            result = result.filter((entry) => entry.status === filters.status);
        }
        if (filters.severity) {
            result = result.filter((entry) => entry.severity === filters.severity);
        }
        if (filters.location) {
            result = result.filter((entry) => entry.location === filters.location);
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

                if (sortConfig.key === 'daysOverdue') {
                    aValue = typeof a.daysOverdue === 'number' ? a.daysOverdue : 0;
                    bValue = typeof b.daysOverdue === 'number' ? b.daysOverdue : 0;
                }

                if (aValue < bValue) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }

        return result;
    }, [entries, searchTerm, filters, sortConfig, activeTab]);

    // Pagination
    const paginatedEntries = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredAndSortedEntries.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredAndSortedEntries, currentPage]);

    const totalPages = Math.ceil(filteredAndSortedEntries.length / itemsPerPage);

    const handleSort = (key) => {
        setSortConfig((current) => ({
            key,
            direction:
                current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    const clearFilters = () => {
        setSearchTerm('');
        setFilters({
            status: '',
            severity: '',
            location: '',
            dateRange: { start: '', end: '' },
        });
        setShowFilters(false);
        setCurrentPage(1);
    };

    const hasActiveFilters =
        searchTerm ||
        filters.status ||
        filters.severity ||
        filters.location ||
        filters.dateRange.start ||
        filters.dateRange.end;

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'Critical':
                return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400';
            case 'High':
                return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400';
            case 'Medium':
                return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
            case 'Low':
                return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
            default:
                return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400';
        }
    };

    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'Critical':
                return <AlertOctagon className="h-4 w-4 text-red-600 dark:text-red-400" />;
            case 'High':
                return <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />;
            case 'Medium':
                return <AlertIcon className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />;
            case 'Low':
                return <Info className="h-4 w-4 text-green-600 dark:text-green-400" />;
            default:
                return <Info className="h-4 w-4 text-gray-600 dark:text-gray-400" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'open':
            case 'active':
                return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
            case 'closed':
            case 'inactive':
                return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400';
            case 'in progress':
            case 'scheduled':
                return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
            case 'leave':
                return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400';
            default:
                return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400';
        }
    };

    const SortableHeader = ({ children, sortKey, className = '' }) => (
        <th
            className={`py-3 px-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${className}`}
            onClick={() => handleSort(sortKey)}
        >
            <div className="flex items-center gap-1">
                {children}
                {sortConfig.key === sortKey &&
                    (sortConfig.direction === 'asc' ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                    ))}
            </div>
        </th>
    );

    const ActionButton = ({ onClick, icon: Icon, color, title }) => {
        const colorClasses = {
            blue: 'hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20',
            emerald:
                'hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20',
            red: 'hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
            gray: 'hover:text-gray-600 dark:hover:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700',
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

    const Info = ({ label, value }) => (
        <div className="space-y-0.5">
            <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
                {value || ''}
            </p>
        </div>
    );

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    <span className="ml-2.5 text-sm text-gray-600 dark:text-gray-400">
                        Loading escalations...
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto min-h-screen bg-gray-50 dark:bg-gray-900 px-6 pt-2 space-y-4">
            {/* Header */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Vehicle Escalations
                </h2>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                <div
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('all')}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {stats.total}
                            </p>
                        </div>
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Across all categories
                    </p>
                </div>

                <div
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('critical')}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Critical</p>
                            <p className="text-xl font-bold text-red-600 dark:text-red-400">
                                {stats.critical}
                            </p>
                        </div>
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                            <AlertOctagon className="h-4 w-4 text-red-600 dark:text-red-400" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Require immediate action
                    </p>
                </div>

                <div
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('high')}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">High</p>
                            <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                                {stats.high}
                            </p>
                        </div>
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                            <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Action needed soon
                    </p>
                </div>

                <div
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('medium')}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Medium</p>
                            <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                                {stats.medium}
                            </p>
                        </div>
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                            <AlertIcon className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Monitor closely
                    </p>
                </div>

                <div
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('low')}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Low</p>
                            <p className="text-xl font-bold text-gray-600 dark:text-gray-400">
                                {stats.low}
                            </p>
                        </div>
                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                            <Info className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        No immediate action
                    </p>
                </div>
            </div>

            {/* Main List Card */}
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
                                    placeholder="Search by vehicle, driver..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* Filter Buttons */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${showFilters || hasActiveFilters
                                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                            >
                                <Filter className="h-3.5 w-3.5" />
                                Filters
                                {hasActiveFilters && (
                                    <span className="ml-0.5 px-1.5 py-0.5 bg-blue-600 text-white rounded-full text-[10px]">
                                        {Object.values(filters).filter((v) => v !== '' && v !== null && v !== undefined)
                                            .length + (searchTerm ? 1 : 0)}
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
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                                        <CheckCircle className="inline h-3 w-3 mr-1" /> Status
                                    </label>
                                    <select
                                        value={filters.status}
                                        onChange={(e) => {
                                            setFilters({ ...filters, status: e.target.value });
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">All Status</option>
                                        {uniqueStatuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                                        <AlertCircle className="inline h-3 w-3 mr-1" /> Severity
                                    </label>
                                    <select
                                        value={filters.severity}
                                        onChange={(e) => {
                                            setFilters({ ...filters, severity: e.target.value });
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">All Severity</option>
                                        {uniqueSeverities.map((severity) => (
                                            <option key={severity} value={severity}>
                                                {severity}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                                        <Car className="inline h-3 w-3 mr-1" /> Location
                                    </label>
                                    <select
                                        value={filters.location}
                                        onChange={(e) => {
                                            setFilters({ ...filters, location: e.target.value });
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">All Locations</option>
                                        {uniqueLocations.map((location) => (
                                            <option key={location} value={location}>
                                                {location}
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
                                                onRemove={() => setSearchTerm('')}
                                            />
                                        )}

                                        {filters.status && (
                                            <FilterChip
                                                label={`Status: ${filters.status}`}
                                                onRemove={() => setFilters({ ...filters, status: '' })}
                                            />
                                        )}

                                        {filters.severity && (
                                            <FilterChip
                                                label={`Severity: ${filters.severity}`}
                                                onRemove={() => setFilters({ ...filters, severity: '' })}
                                            />
                                        )}

                                        {filters.location && (
                                            <FilterChip
                                                label={`Location: ${filters.location}`}
                                                onRemove={() => setFilters({ ...filters, location: '' })}
                                            />
                                        )}

                                        {filters.dateRange.start && (
                                            <FilterChip
                                                label={`From: ${new Date(filters.dateRange.start).toLocaleDateString()}`}
                                                onRemove={() =>
                                                    setFilters({
                                                        ...filters,
                                                        dateRange: { ...filters.dateRange, start: '' },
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
                                                        dateRange: { ...filters.dateRange, end: '' },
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
                                            selectedEntries.length === paginatedEntries.length &&
                                            paginatedEntries.length > 0
                                        }
                                        onChange={() => handleSelectEntry('all')}
                                        className="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                </th>
                                <SortableHeader sortKey="type" className="min-w-[180px]">
                                    Escalation Type
                                </SortableHeader>
                                <SortableHeader sortKey="vehicleNumber">Vehicle</SortableHeader>
                                <SortableHeader sortKey="driverName">Driver</SortableHeader>
                                <SortableHeader sortKey="date">Due Date</SortableHeader>
                                <SortableHeader sortKey="status">Status</SortableHeader>
                                <SortableHeader sortKey="severity">Severity</SortableHeader>
                                <SortableHeader sortKey="daysOverdue">Days Status</SortableHeader>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedEntries.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-8 px-4 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                                            <AlertTriangle className="h-10 w-10 mb-3 opacity-50" />
                                            <p className="text-base font-medium mb-1">No escalations found</p>
                                            <p className="text-sm">
                                                {searchTerm || Object.values(filters).some((v) => v)
                                                    ? 'Try adjusting your search or filters'
                                                    : 'No escalations available'}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedEntries.map((entry) => (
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
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    {/* {getSeverityIcon(entry.severity)} */}
                                                    <p className="font-medium text-sm text-gray-900 dark:text-white">
                                                        {entry.type}
                                                    </p>
                                                </div>
                                                {/* <p className="text-xs text-gray-500 dark:text-gray-400 ml-6">
                                                    {entry.description}
                                                </p> */}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div>
                                                <p className="font-medium text-sm text-gray-900 dark:text-white">
                                                    {entry.vehicleNumber}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {entry.vehicleModel || ''}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div>
                                                <p className="font-medium text-sm text-gray-900 dark:text-white flex items-center gap-1">
                                                    <User className="h-3 w-3 text-gray-400" />
                                                    {entry.driverName}
                                                </p>
                                                {entry.phone && (
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                        <Phone className="h-3 w-3 text-gray-400" />
                                                        {entry.phone}
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div>
                                                <p className="text-sm text-gray-900 dark:text-white">
                                                    {entry.date ? new Date(entry.date).toLocaleDateString('en-IN', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    }) : ''}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                                    entry.status
                                                )}`}
                                            >
                                                {entry.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(
                                                    entry.severity
                                                )}`}
                                            >
                                                {entry.severity}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`text-sm font-medium ${entry.daysOverdue > 0
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : entry.daysOverdue === 0
                                                            ? 'text-orange-600 dark:text-orange-400'
                                                            : 'text-green-600 dark:text-green-400'
                                                    }`}
                                            >
                                                {entry.daysOverdue > 0
                                                    ? `${entry.daysOverdue} days overdue`
                                                    : entry.daysOverdue === 0
                                                        ? 'Due today'
                                                        : `${Math.abs(entry.daysOverdue)} days remaining`
                                                }
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-0.5">
                                                <ActionButton
                                                    onClick={() => {
                                                        setViewEntry(entry);
                                                        handleViewDetails(entry);
                                                    }}
                                                    icon={Eye}
                                                    color="blue"
                                                    title="View Details"
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer with summary and pagination */}
                {filteredAndSortedEntries.length > 0 && (
                    <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-4 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                {selectedEntries.length > 0 ? (
                                    <span>
                                        {selectedEntries.length} of {filteredAndSortedEntries.length}{' '}
                                        entries selected
                                    </span>
                                ) : (
                                    <span>
                                        Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                                        {Math.min(currentPage * itemsPerPage, filteredAndSortedEntries.length)}{' '}
                                        of {filteredAndSortedEntries.length} entries
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Total: </span>
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {filteredAndSortedEntries.length} escalations
                                    </span>
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                            disabled={currentPage === 1}
                                            className="p-1 rounded border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNum;
                                            if (totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i;
                                            } else {
                                                pageNum = currentPage - 2 + i;
                                            }
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setCurrentPage(pageNum)}
                                                    className={`px-3 py-1 rounded text-sm ${currentPage === pageNum
                                                        ? 'bg-blue-600 text-white'
                                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                        {totalPages > 5 && currentPage < totalPages - 2 && (
                                            <span className="text-gray-400 dark:text-gray-500">…</span>
                                        )}
                                        <button
                                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                            disabled={currentPage === totalPages}
                                            className="p-1 rounded border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* View Entry Modal */}
            {viewEntry && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl shadow-xl">
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
                            <div className="flex items-center gap-2.5">
                                <div className="h-9 w-9 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                    <AlertTriangle className="h-4.5 w-4.5 text-red-600 dark:text-red-400" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                        Escalation Details
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        {viewEntry.type} • {viewEntry.vehicleNumber}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setViewEntry(null)}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                                <X className="h-5 w-5 text-gray-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-4 space-y-4 text-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <Info label="Escalation Type" value={viewEntry.type} />
                                <Info label="Description" value={viewEntry.description} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <Info label="Vehicle Number" value={viewEntry.vehicleNumber} />
                                <Info label="Vehicle Model" value={viewEntry.vehicleModel || 'N/A'} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <Info label="Driver Name" value={viewEntry.driverName} />
                                {viewEntry.phone && <Info label="Phone" value={viewEntry.phone} />}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                            viewEntry.status
                                        )}`}
                                    >
                                        {viewEntry.status}
                                    </span>
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Severity</p>
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(
                                            viewEntry.severity
                                        )}`}
                                    >
                                        {viewEntry.severity}
                                    </span>
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Days Status</p>
                                    <p className={`text-sm font-medium ${viewEntry.daysOverdue > 0
                                            ? 'text-red-600 dark:text-red-400'
                                            : viewEntry.daysOverdue === 0
                                                ? 'text-orange-600 dark:text-orange-400'
                                                : 'text-green-600 dark:text-green-400'
                                        }`}>
                                        {viewEntry.daysOverdue > 0
                                            ? `${viewEntry.daysOverdue} days overdue`
                                            : viewEntry.daysOverdue === 0
                                                ? 'Due today'
                                                : `${Math.abs(viewEntry.daysOverdue)} days remaining`
                                        }
                                    </p>
                                </div>
                            </div>

                            {viewEntry.date && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <Info
                                        label="Due Date"
                                        value={new Date(viewEntry.date).toLocaleDateString('en-IN', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                        })}
                                    />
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
    );
};

export default EscalationList;