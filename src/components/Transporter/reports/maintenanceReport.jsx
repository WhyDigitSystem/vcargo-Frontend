import React, { useState, useEffect, useRef } from 'react';
import {
    Wrench, Search, Filter, ChevronDown, Download, Plus,
    Eye, MoreVertical, Loader, X, AlertCircle,
    TrendingUp, TrendingDown, DollarSign, Calendar,
    Truck, User, MapPin, Clock, Receipt,
    LayoutGrid, List, Printer, Gauge,
    AlertTriangle, CheckCircle, CircleDot,
    Car, Activity, Zap, Droplets, Route,
    FileText, Settings, Tool, ClipboardCheck,
    Shield, Clock as ClockIcon, AlertOctagon
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { maintananceAPI } from '../../../api/maintananceAPI';
import * as XLSX from 'xlsx';
import { companyProfileAPI } from '../../../api/companyProfileAPI';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const MaintenanceReport = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [vehicleFilter, setVehicleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedMaintenance, setSelectedMaintenance] = useState(null);
    const [maintenanceRecords, setMaintenanceRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [activeTab, setActiveTab] = useState('all');
    const [companyProfile, setCompanyProfile] = useState(null);
    const dropdownRef = useRef(null);

    const { user } = useSelector((state) => state.auth);
    const orgId = user?.orgId;

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return dateString;
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    };

    // Helper function to format currency
    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return '₹ 0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Helper function to get status badge
    const getStatusBadge = (status) => {
        const config = {
            'pending': {
                color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
                icon: <Clock className="w-3 h-3" />,
                label: 'Pending'
            },
            'in_progress': {
                color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
                icon: <Activity className="w-3 h-3" />,
                label: 'In Progress'
            },
            'scheduled': {
                color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
                icon: <Calendar className="w-3 h-3" />,
                label: 'Scheduled'
            },
            'completed': {
                color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
                icon: <CheckCircle className="w-3 h-3" />,
                label: 'Completed'
            },
            'cancelled': {
                color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
                icon: <X className="w-3 h-3" />,
                label: 'Cancelled'
            }
        };
        return config[status] || config['pending'];
    };

    // Helper function to get priority badge
    const getPriorityBadge = (priority) => {
        const config = {
            'low': {
                color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
                label: 'Low'
            },
            'medium': {
                color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
                label: 'Medium'
            },
            'high': {
                color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
                label: 'High'
            },
            'urgent': {
                color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                label: 'Urgent'
            }
        };
        return config[priority] || config['low'];
    };

    // Helper function to get type badge
    const getTypeBadge = (type) => {
        const config = {
            'preventive': {
                color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                icon: <Shield className="w-3 h-3" />,
                label: 'Preventive'
            },
            'corrective': {
                color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
                icon: <Wrench className="w-3 h-3" />,
                label: 'Corrective'
            },
            'emergency': {
                color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                icon: <AlertOctagon className="w-3 h-3" />,
                label: 'Emergency'
            },
            'routine': {
                color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
                icon: <ClipboardCheck className="w-3 h-3" />,
                label: 'Routine'
            }
        };
        return config[type] || config['routine'];
    };

    // Fetch company profile
    useEffect(() => {
        const fetchCompanyProfile = async () => {
            try {
                const response = await companyProfileAPI.getAllCompanyProfile({
                    count: 10,
                    page: 1,
                    orgId: orgId
                });
                if (response && response.paramObjectsMap?.companyProfile?.data) {
                    const companyData = response.paramObjectsMap.companyProfile.data[0];
                    setCompanyProfile(companyData);
                }
            } catch (err) {
                console.error('Error fetching company profile:', err);
            }
        };
        if (orgId) {
            fetchCompanyProfile();
        }
    }, [orgId]);

    // Fetch maintenance data from API
    useEffect(() => {
        const fetchMaintenanceData = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await maintananceAPI.getAllMaintenance(orgId);

                if (response) {
                    let maintenanceData = [];

                    // Handle different response structures
                    if (response.maintenanceRecords && Array.isArray(response.maintenanceRecords)) {
                        maintenanceData = response.maintenanceRecords;
                    } else if (response.maintenanceEntries && Array.isArray(response.maintenanceEntries)) {
                        maintenanceData = response.maintenanceEntries;
                    } else if (response.maintenances && Array.isArray(response.maintenances)) {
                        maintenanceData = response.maintenances;
                    } else if (response.paramObjectsMap?.maintenance) {
                        maintenanceData = response.paramObjectsMap.maintenance;
                    } else if (response.data?.paramObjectsMap?.maintenance) {
                        maintenanceData = response.data.paramObjectsMap.maintenance;
                    } else if (Array.isArray(response)) {
                        maintenanceData = response;
                    } else if (response.maintenance && Array.isArray(response.maintenance)) {
                        maintenanceData = response.maintenance;
                    } else if (response.status === true && response.paramObjectsMap) {
                        const keys = Object.keys(response.paramObjectsMap);
                        for (const key of keys) {
                            if (Array.isArray(response.paramObjectsMap[key])) {
                                maintenanceData = response.paramObjectsMap[key];
                                break;
                            }
                        }
                    }

                    if (maintenanceData && maintenanceData.length > 0) {
                        const transformedData = maintenanceData.map(entry => {
                            const scheduledDate = entry.scheduledDate || entry.scheduledDate || '';
                            const isOverdue = entry.status === 'pending' && scheduledDate && new Date(scheduledDate) < new Date();

                            return {
                                id: entry.id || Math.random().toString(36).substring(7),
                                title: entry.title || 'N/A',
                                type: entry.type || 'routine',
                                status: entry.status || 'pending',
                                priority: entry.priority || 'medium',
                                scheduledDate: scheduledDate,
                                completedDate: entry.completedDate || '',
                                odometerReading: entry.odometerReading || 0,
                                totalCost: entry.totalCost || 0,
                                estimatedCost: entry.estimatedCost || 0,
                                serviceCenter: entry.serviceCenter || 'N/A',
                                mechanic: entry.mechanic || 'N/A',
                                description: entry.description || '',
                                notes: entry.notes || '',
                                branchName: entry.branchName || 'N/A',
                                vehicle: entry.vehicle?.vehicleNumber || entry.vehicleNumber || 'N/A',
                                vehicleModel: entry.vehicle?.model || entry.model || 'N/A',
                                vehicleDetails: entry.vehicle || null,
                                parts: entry.parts || [],
                                isOverdue: isOverdue,
                                createdOn: entry.commonDate?.createdon || entry.createdOn || ''
                            };
                        });

                        setMaintenanceRecords(transformedData);
                        setError(null);
                    } else {
                        setMaintenanceRecords([]);
                        setError('No maintenance records found');
                    }
                } else {
                    setError('Failed to fetch maintenance data');
                    setMaintenanceRecords([]);
                }
            } catch (err) {
                console.error('Error fetching maintenance data:', err);
                setError('Error loading maintenance data. Please try again.');
                setMaintenanceRecords([]);
            } finally {
                setLoading(false);
            }
        };

        if (orgId) {
            fetchMaintenanceData();
        } else {
            setLoading(false);
            setError('Organization ID not found');
        }
    }, [orgId]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Calculate statistics
    const calculateStats = () => {
        const filtered = getFilteredMaintenance();
        const totalRecords = filtered.length;
        const totalCost = filtered.reduce((sum, t) => sum + (t.totalCost || 0), 0);
        const overdue = filtered.filter(t => t.isOverdue).length;
        const pending = filtered.filter(t => t.status === 'pending').length;
        const completed = filtered.filter(t => t.status === 'completed').length;
        const inProgress = filtered.filter(t => t.status === 'in_progress').length;
        const scheduled = filtered.filter(t => t.status === 'scheduled').length;

        return { totalRecords, totalCost, overdue, pending, completed, inProgress, scheduled };
    };

    const getFilteredMaintenance = () => {
        return maintenanceRecords.filter(record => {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch = record.title?.toLowerCase().includes(searchLower) ||
                record.vehicle?.toLowerCase().includes(searchLower) ||
                record.serviceCenter?.toLowerCase().includes(searchLower) ||
                record.mechanic?.toLowerCase().includes(searchLower);

            const matchesVehicle = vehicleFilter === 'all' || record.vehicle === vehicleFilter;
            const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
            const matchesType = typeFilter === 'all' || record.type === typeFilter;

            // Tab filter
            let matchesTab = true;
            const today = new Date();
            const todayStr = today.toISOString().split('T')[0];
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            switch (activeTab) {
                case 'today':
                    matchesTab = record.scheduledDate === todayStr;
                    break;
                case 'yesterday':
                    matchesTab = record.scheduledDate === yesterdayStr;
                    break;
                case 'week': {
                    const weekStart = new Date(today);
                    weekStart.setDate(today.getDate() - today.getDay());
                    matchesTab = record.scheduledDate && new Date(record.scheduledDate) >= weekStart;
                    break;
                }
                case 'month': {
                    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                    matchesTab = record.scheduledDate && new Date(record.scheduledDate) >= monthStart;
                    break;
                }
                default:
                    matchesTab = true;
            }

            return matchesSearch && matchesVehicle && matchesStatus && matchesType && matchesTab;
        });
    };

    const filteredMaintenance = getFilteredMaintenance();
    const stats = calculateStats();

    // Handle Export with Excel formatting
    const handleExport = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Maintenance Report");

            const logoBase64 = companyProfile?.companyLogo;

            if (logoBase64) {
                try {
                    const imageId = workbook.addImage({
                        base64: logoBase64.startsWith("data:")
                            ? logoBase64
                            : `data:image/png;base64,${logoBase64}`,
                        extension: "png",
                    });

                    worksheet.addImage(imageId, {
                        tl: { col: 0.2, row: 0.2 },
                        ext: { width: 80, height: 80 },
                    });
                } catch (imgError) {
                    console.error('Error adding logo:', imgError);
                }
            }

            // Company Details
            const companyName = companyProfile?.companyName || "VCARGO";
            const address = companyProfile?.companyAddresses?.[0]?.billingAddress || "";
            const phone = companyProfile?.phoneNo || "";
            const email = companyProfile?.emailAddress || "";
            const gst = companyProfile?.gstNo || "";

            // Merge Title
            worksheet.mergeCells("B1:H2");
            const titleCell = worksheet.getCell("B1");
            titleCell.value = companyName;
            titleCell.font = {
                bold: true,
                size: 22,
                color: { argb: "FFFFFF" }
            };
            titleCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "0F4C81" }
            };
            titleCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };
            worksheet.getRow(1).height = 35;
            worksheet.getRow(2).height = 35;

            // Report Title
            worksheet.mergeCells("A6:H6");
            const reportCell = worksheet.getCell("A6");
            reportCell.value = "MAINTENANCE REPORT";
            reportCell.font = {
                size: 16,
                bold: true,
                color: { argb: "FFFFFF" }
            };
            reportCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "00897B" }
            };
            reportCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };

            // Headers
            const headers = [
                "S.No",
                "Vehicle",
                "Title",
                "Status",
                "Priority",
                "Scheduled Date",
                "Mechanic",
                "Total Cost"
            ];

            worksheet.addRow([]);
            const headerRow = worksheet.addRow(headers);

            headerRow.eachCell((cell) => {
                cell.font = {
                    bold: true,
                    color: { argb: "FFFFFF" },
                };
                cell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: "1F4E78" },
                };
                cell.alignment = {
                    horizontal: "center",
                    vertical: "middle",
                };
                cell.border = {
                    top: { style: "thin" },
                    bottom: { style: "thin" },
                    left: { style: "thin" },
                    right: { style: "thin" },
                };
            });

            // Data
            if (filteredMaintenance.length === 0) {
                const emptyRow = worksheet.addRow(['No maintenance records found', '', '', '', '', '', '', '']);
                emptyRow.getCell(1).alignment = { horizontal: 'center' };
                worksheet.mergeCells(`A${worksheet.rowCount}:H${worksheet.rowCount}`);
            } else {
                filteredMaintenance.forEach((item, index) => {
                    const row = worksheet.addRow([
                        index + 1,
                        item.vehicle || 'N/A',
                        item.title || 'N/A',
                        item.status || 'N/A',
                        item.priority || 'N/A',
                        formatDate(item.scheduledDate),
                        item.mechanic || 'N/A',
                        item.totalCost || 0,
                    ]);

                    row.eachCell((cell, col) => {
                        cell.border = {
                            top: { style: "thin" },
                            bottom: { style: "thin" },
                            left: { style: "thin" },
                            right: { style: "thin" },
                        };
                        cell.alignment = {
                            vertical: "middle",
                            horizontal: col === 8 ? "right" : "left",
                        };
                    });
                });

                // Total Row
                const total = filteredMaintenance.reduce(
                    (sum, item) => sum + Number(item.totalCost || 0),
                    0
                );

                const totalRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "TOTAL",
                    total,
                ]);

                totalRow.eachCell((cell) => {
                    cell.font = { bold: true };
                    cell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFF2CC" },
                    };
                    cell.border = {
                        top: { style: "thin" },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" },
                    };
                });
            }

            // Column Widths
            worksheet.columns = [
                { width: 10 },
                { width: 18 },
                { width: 30 },
                { width: 15 },
                { width: 15 },
                { width: 20 },
                { width: 20 },
                { width: 18 },
            ];

            // Freeze Header
            worksheet.views = [
                {
                    state: "frozen",
                    ySplit: 6,
                },
            ];

            // Download
            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            });
            saveAs(blob, `Maintenance_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report. Please try again.');
        }
    };

    // Handle View Details
    const handleViewDetails = (record) => {
        setSelectedMaintenance(record);
        setShowDetails(true);
        setDropdownOpen(null);
    };

    const tabs = [
        { id: 'all', label: 'All Records' },
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: 'week', label: 'This Week' },
        { id: 'month', label: 'This Month' }
    ];

    // Maintenance Card Component
    const MaintenanceCard = ({ record }) => {
        const statusConfig = getStatusBadge(record.status);
        const priorityConfig = getPriorityBadge(record.priority);
        const typeConfig = getTypeBadge(record.type);
        const isOverdue = record.isOverdue;

        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/40 dark:to-amber-800/40 flex items-center justify-center flex-shrink-0">
                                <Wrench className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{record.title}</h3>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{record.vehicle}</span>
                                    <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{record.vehicleModel}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${statusConfig.color}`}>
                                {statusConfig.icon}
                                {statusConfig.label}
                            </span>
                            {isOverdue && (
                                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                    <AlertTriangle className="w-3 h-3" />
                                    Overdue
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-xs">
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>Scheduled: {formatDate(record.scheduledDate)}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <User className="w-3.5 h-3.5" />
                                <span>{record.mechanic}</span>
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeConfig.color}`}>
                                    {typeConfig.icon}
                                    {typeConfig.label}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${priorityConfig.color}`}>
                                    {priorityConfig.label}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Odometer</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{record.odometerReading} km</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Estimated Cost</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(record.estimatedCost)}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Total Cost</p>
                            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(record.totalCost)}</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Service:</span>
                            <span className="text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{record.serviceCenter}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handleViewDetails(record)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                aria-label="View details"
                            >
                                <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                aria-label="More options"
                            >
                                <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Table View Component
    const TableView = () => (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Maintenance
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Vehicle
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Scheduled Date
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Cost
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Priority
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredMaintenance.map((record) => {
                            const statusConfig = getStatusBadge(record.status);
                            const priorityConfig = getPriorityBadge(record.priority);
                            const typeConfig = getTypeBadge(record.type);
                            return (
                                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${typeConfig.color}`}>
                                                    {typeConfig.icon}
                                                    {typeConfig.label}
                                                </span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">{record.title}</span>
                                            </div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                {record.serviceCenter} • {record.mechanic}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col gap-0.5">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                                                {statusConfig.icon}
                                                {statusConfig.label}
                                            </span>
                                            {record.isOverdue && (
                                                <span className="inline-flex items-center gap-1 text-[10px] text-red-600 dark:text-red-400">
                                                    <AlertTriangle className="w-3 h-3" />
                                                    Overdue
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="text-sm text-slate-700 dark:text-slate-300">{record.vehicle}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">{record.vehicleModel}</div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="text-sm text-slate-700 dark:text-slate-300">{formatDate(record.scheduledDate)}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">{record.odometerReading} km</div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(record.totalCost)}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">Est: {formatCurrency(record.estimatedCost)}</div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityConfig.color}`}>
                                            {priorityConfig.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => handleViewDetails(record)}
                                                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                                aria-label="View details"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button
                                                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                                aria-label="More options"
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // Maintenance Details Modal
    const MaintenanceDetailsModal = () => {
        if (!selectedMaintenance) return null;
        const statusConfig = getStatusBadge(selectedMaintenance.status);
        const priorityConfig = getPriorityBadge(selectedMaintenance.priority);
        const typeConfig = getTypeBadge(selectedMaintenance.type);

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                    <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
                                <Wrench className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Maintenance Details</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedMaintenance.title}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowDetails(false)}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                            aria-label="Close details"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-6">
                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Status</p>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                                    {statusConfig.icon}
                                    {statusConfig.label}
                                </span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Priority</p>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${priorityConfig.color}`}>
                                    {priorityConfig.label}
                                </span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Total Cost</p>
                                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedMaintenance.totalCost)}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Odometer</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedMaintenance.odometerReading} km</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <ClipboardCheck className="w-4 h-4 text-orange-500" />
                                    Basic Information
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Title</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.title}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Type</span>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${typeConfig.color}`}>
                                            {typeConfig.icon}
                                            {typeConfig.label}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Service Center</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.serviceCenter}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Mechanic</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.mechanic}</span>
                                    </div>
                                    {selectedMaintenance.isOverdue && (
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Status</span>
                                            <span className="text-sm font-medium text-red-600 dark:text-red-400 flex items-center gap-1">
                                                <AlertTriangle className="w-4 h-4" />
                                                Overdue
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-orange-500" />
                                    Schedule
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Scheduled Date</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatDate(selectedMaintenance.scheduledDate)}</span>
                                    </div>
                                    {selectedMaintenance.completedDate && (
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Completed Date</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{formatDate(selectedMaintenance.completedDate)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Odometer Reading</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.odometerReading} km</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-orange-500" />
                                    Vehicle Information
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Vehicle</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.vehicle}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Model</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.vehicleModel}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Branch</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedMaintenance.branchName}</span>
                                    </div>
                                </div>
                            </div>

                            {selectedMaintenance.parts && selectedMaintenance.parts.length > 0 && (
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <Settings className="w-4 h-4 text-orange-500" />
                                        Parts & Cost Breakdown
                                    </h4>
                                    <div className="space-y-2">
                                        {selectedMaintenance.parts.map((part, index) => (
                                            <div key={index} className="flex justify-between items-center p-2 bg-white dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <span className="text-sm font-medium text-slate-900 dark:text-white">{part.name}</span>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">Qty: {part.quantity}</span>
                                                </div>
                                                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(part.cost)}</span>
                                            </div>
                                        ))}
                                        <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Total</span>
                                            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedMaintenance.totalCost)}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {selectedMaintenance.description && selectedMaintenance.description !== 'NA' && (
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-orange-500" />
                                        Description
                                    </h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{selectedMaintenance.description}</p>
                                </div>
                            )}

                            {selectedMaintenance.notes && selectedMaintenance.notes !== 'NA' && (
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-orange-500" />
                                        Notes
                                    </h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{selectedMaintenance.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <Loader className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">Loading maintenance records...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto p-6">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Error loading maintenance data</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 p-3">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Repair & Maintenance</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={filteredMaintenance.length === 0}
                        >
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-7 gap-3 mb-3">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Records</span>
                            <ClipboardCheck className="w-4 h-4 text-orange-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{stats.totalRecords}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Cost</span>
                            <DollarSign className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(stats.totalCost)}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Overdue</span>
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                        </div>
                        <p className="text-xl font-bold text-red-600 dark:text-red-400 mt-1">{stats.overdue}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Pending</span>
                            <Clock className="w-4 h-4 text-yellow-500" />
                        </div>
                        <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">{stats.pending}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">In Progress</span>
                            <Activity className="w-4 h-4 text-blue-500" />
                        </div>
                        <p className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">{stats.inProgress}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Scheduled</span>
                            <Calendar className="w-4 h-4 text-purple-500" />
                        </div>
                        <p className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">{stats.scheduled}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Completed</span>
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{stats.completed}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                    <div className="flex flex-wrap gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                        {tabs.map((tab) => {
                            const tabCount = tab.id === 'all'
                                ? maintenanceRecords.length
                                : getFilteredMaintenance().length;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                            ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 shadow-sm'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                        }`}
                                >
                                    {tab.label}
                                    <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id
                                            ? 'bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200'
                                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                        }`}>
                                        {tabCount}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* View Toggle */}
                    <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'grid'
                                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="Grid view"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'list'
                                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="List view"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col gap-3 mb-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                            <input
                                type="text"
                                placeholder="Search by title, vehicle, service center, mechanic..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-shadow"
                            />
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="relative">
                                <select
                                    value={vehicleFilter}
                                    onChange={(e) => setVehicleFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                                >
                                    <option value="all">All Vehicles</option>
                                    {[...new Set(maintenanceRecords.map(t => t.vehicle))].filter(v => v && v !== 'N/A').map(v => (
                                        <option key={v} value={v}>{v}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            </div>
                            <div className="relative">
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                                >
                                    <option value="all">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="scheduled">Scheduled</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            </div>
                            <div className="relative">
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                                >
                                    <option value="all">All Types</option>
                                    <option value="preventive">Preventive</option>
                                    <option value="corrective">Corrective</option>
                                    <option value="emergency">Emergency</option>
                                    <option value="routine">Routine</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            </div>
                            <button
                                className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                aria-label="Filter"
                            >
                                <Filter className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Maintenance Display */}
                {filteredMaintenance.length > 0 ? (
                    viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredMaintenance.map((record) => (
                                <MaintenanceCard key={record.id} record={record} />
                            ))}
                        </div>
                    ) : (
                        <TableView />
                    )
                ) : (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Wrench className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No maintenance records found</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {searchTerm || vehicleFilter !== 'all' || statusFilter !== 'all' || typeFilter !== 'all' ?
                                'Try adjusting your search or filters' : 'No maintenance records available'}
                        </p>
                    </div>
                )}
            </div>

            {/* Maintenance Details Modal */}
            {showDetails && <MaintenanceDetailsModal />}
        </div>
    );
};

export default MaintenanceReport;