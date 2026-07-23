import React, { useState, useEffect, useRef } from 'react';
import {
    Circle, Search, Filter, ChevronDown, Download, Plus,
    Eye, MoreVertical, Loader, X, AlertCircle,
    TrendingUp, TrendingDown, DollarSign, Calendar,
    Truck, User, MapPin, Clock, Receipt,
    LayoutGrid, List, Printer, Gauge,
    AlertTriangle, CheckCircle, CircleDot,
    Car, Activity, Zap, Droplets, Route,
    FileText
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { tyreAPI } from '../../../api/tyreAPI';
import { companyProfileAPI } from '../../../api/companyProfileAPI';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const TyreReport = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [vehicleFilter, setVehicleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedTyre, setSelectedTyre] = useState(null);
    const [tyres, setTyres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showTyreDetails, setShowTyreDetails] = useState(false);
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

    // Helper function to get condition status
    const getCondition = (treadDepth) => {
        if (!treadDepth && treadDepth !== 0) return 'Good';
        if (treadDepth <= 2) return 'Critical';
        if (treadDepth <= 4) return 'Poor';
        if (treadDepth <= 6) return 'Fair';
        return 'Good';
    };

    // Helper function to get condition color
    const getConditionColor = (condition) => {
        const config = {
            'Good': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
            'Fair': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            'Poor': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
            'Critical': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
        };
        return config[condition] || config['Good'];
    };

    // Helper function to get status badge
    const getStatusBadge = (status) => {
        const config = {
            'active': {
                color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
                icon: <CheckCircle className="w-3 h-3" />,
                label: 'Active'
            },
            'inactive': {
                color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
                icon: <X className="w-3 h-3" />,
                label: 'Inactive'
            },
            'warning': {
                color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
                icon: <AlertTriangle className="w-3 h-3" />,
                label: 'Needs Attention'
            }
        };
        return config[status] || config['active'];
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

    // Fetch tyre data from API
    useEffect(() => {
        const fetchTyreData = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await tyreAPI.getAllTyre(orgId);

                if (response) {
                    let tyreData = [];

                    // Check for tyreEntries first
                    if (response.tyreEntries && Array.isArray(response.tyreEntries)) {
                        tyreData = response.tyreEntries;
                    } else if (response.tyres && Array.isArray(response.tyres)) {
                        tyreData = response.tyres;
                    } else if (response.paramObjectsMap?.tyre) {
                        tyreData = response.paramObjectsMap.tyre;
                    } else if (response.data?.paramObjectsMap?.tyre) {
                        tyreData = response.data.paramObjectsMap.tyre;
                    } else if (Array.isArray(response)) {
                        tyreData = response;
                    } else if (response.tyre && Array.isArray(response.tyre)) {
                        tyreData = response.tyre;
                    } else if (response.status === true && response.paramObjectsMap) {
                        const keys = Object.keys(response.paramObjectsMap);
                        for (const key of keys) {
                            if (Array.isArray(response.paramObjectsMap[key])) {
                                tyreData = response.paramObjectsMap[key];
                                break;
                            }
                        }
                    }

                    if (tyreData && tyreData.length > 0) {
                        const transformedTyreData = tyreData.map(entry => {
                            const condition = getCondition(entry.treadDepth);
                            return {
                                id: entry.id || Math.random().toString(36).substring(7),
                                serialNumber: entry.serialNumber || 'N/A',
                                brand: entry.brand || 'N/A',
                                model: entry.model || 'N/A',
                                size: entry.size || 'N/A',
                                position: entry.position || 'N/A',
                                status: entry.status || 'active',
                                purchaseDate: entry.purchaseDate || '',
                                purchaseCost: entry.purchaseCost || 0,
                                odometerReading: entry.odometerReading || 0,
                                treadDepth: entry.treadDepth || 0,
                                recommendedPressure: entry.recommendedPressure || 0,
                                pressure: entry.pressure || 0,
                                notes: entry.notes || '',
                                branchName: entry.branchName || 'N/A',
                                vehicle: entry.vehicle?.vehicleNumber || entry.vehicleNumber || 'N/A',
                                vehicleModel: entry.vehicle?.model || entry.model || 'N/A',
                                vehicleDetails: entry.vehicle || null,
                                condition: condition,
                                conditionColor: getConditionColor(condition),
                                age: calculateAge(entry.purchaseDate),
                                createdOn: entry.commonDate?.createdon || entry.createdOn || ''
                            };
                        });

                        setTyres(transformedTyreData);
                        setError(null);
                    } else {
                        setTyres([]);
                        setError('No tyres found');
                    }
                } else {
                    setError('Failed to fetch tyre data');
                    setTyres([]);
                }
            } catch (err) {
                console.error('Error fetching tyre data:', err);
                setError('Error loading tyre data. Please try again.');
                setTyres([]);
            } finally {
                setLoading(false);
            }
        };

        if (orgId) {
            fetchTyreData();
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

    // Calculate age from purchase date
    const calculateAge = (purchaseDate) => {
        if (!purchaseDate) return 'N/A';
        try {
            const date = new Date(purchaseDate);
            if (isNaN(date.getTime())) return 'N/A';
            const today = new Date();
            const diffTime = today - date;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays < 30) return `${diffDays} days`;
            if (diffDays < 365) return `${Math.floor(diffDays / 30)} months`;
            return `${Math.floor(diffDays / 365)} years`;
        } catch (error) {
            return 'N/A';
        }
    };

    // Calculate statistics
    const calculateStats = () => {
        const filtered = getFilteredTyres();
        const totalTyres = filtered.length;
        const totalInvestment = filtered.reduce((sum, t) => sum + (t.purchaseCost || 0), 0);
        const avgCost = totalTyres > 0 ? totalInvestment / totalTyres : 0;
        const avgTreadDepth = totalTyres > 0 ? filtered.reduce((sum, t) => sum + (t.treadDepth || 0), 0) / totalTyres : 0;
        const needsAttention = filtered.filter(t => t.condition === 'Critical' || t.condition === 'Poor').length;
        const activeVehicles = new Set(filtered.map(t => t.vehicle)).size;

        return { totalTyres, totalInvestment, avgCost, avgTreadDepth, needsAttention, activeVehicles };
    };

    const getFilteredTyres = () => {
        return tyres.filter(tyre => {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch = tyre.serialNumber?.toLowerCase().includes(searchLower) ||
                tyre.brand?.toLowerCase().includes(searchLower) ||
                tyre.vehicle?.toLowerCase().includes(searchLower);

            const matchesVehicle = vehicleFilter === 'all' || tyre.vehicle === vehicleFilter;
            const matchesStatus = statusFilter === 'all' || tyre.status === statusFilter;

            // Tab filter
            let matchesTab = true;
            const today = new Date();
            const todayStr = today.toISOString().split('T')[0];
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            switch (activeTab) {
                case 'today':
                    matchesTab = tyre.purchaseDate === todayStr;
                    break;
                case 'yesterday':
                    matchesTab = tyre.purchaseDate === yesterdayStr;
                    break;
                case 'week': {
                    const weekStart = new Date(today);
                    weekStart.setDate(today.getDate() - today.getDay());
                    matchesTab = tyre.purchaseDate && new Date(tyre.purchaseDate) >= weekStart;
                    break;
                }
                case 'month': {
                    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                    matchesTab = tyre.purchaseDate && new Date(tyre.purchaseDate) >= monthStart;
                    break;
                }
                default:
                    matchesTab = true;
            }

            return matchesSearch && matchesVehicle && matchesStatus && matchesTab;
        });
    };

    const filteredTyres = getFilteredTyres();
    const stats = calculateStats();

    // Handle Export with Excel formatting
    const handleExport = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Tyre Report");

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
            reportCell.value = "TYRE MANAGEMENT REPORT";
            reportCell.font = {
                size: 16,
                bold: true,
                color: { argb: "FFFFFF" }
            };
            reportCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "1A73E8" }
            };
            reportCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };

            // Headers
            const headers = [
                "S.No",
                "Serial Number",
                "Brand",
                "Model",
                "Size",
                "Vehicle",
                "Position",
                "Status",
                "Condition",
                "Purchase Date",
                "Purchase Cost (₹)",
                "Odometer (km)",
                "Tread Depth (mm)",
                "Pressure (PSI)",
                "Age"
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
            if (filteredTyres.length === 0) {
                const emptyRow = worksheet.addRow(['No tyre records found', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
                emptyRow.getCell(1).alignment = { horizontal: 'center' };
                worksheet.mergeCells(`A${worksheet.rowCount}:O${worksheet.rowCount}`);
            } else {
                filteredTyres.forEach((item, index) => {
                    const row = worksheet.addRow([
                        index + 1,
                        item.serialNumber || 'N/A',
                        item.brand || 'N/A',
                        item.model || 'N/A',
                        item.size || 'N/A',
                        item.vehicle || 'N/A',
                        item.position || 'N/A',
                        item.status || 'N/A',
                        item.condition || 'N/A',
                        formatDate(item.purchaseDate),
                        item.purchaseCost || 0,
                        item.odometerReading || 0,
                        item.treadDepth || 0,
                        item.pressure || 0,
                        item.age || 'N/A'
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
                            horizontal: col === 11 ? "right" : "left",
                        };
                    });
                });

                // Total Row
                const totalInvestment = filteredTyres.reduce(
                    (sum, item) => sum + Number(item.purchaseCost || 0),
                    0
                );
                const avgTread = filteredTyres.length > 0
                    ? filteredTyres.reduce((sum, item) => sum + Number(item.treadDepth || 0), 0) / filteredTyres.length
                    : 0;

                const totalRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    totalInvestment,
                    "",
                    avgTread.toFixed(1),
                    "",
                    ""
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

                // Add summary row with labels
                const summaryRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "TOTAL INVESTMENT",
                    "",
                    "AVG TREAD DEPTH",
                    "",
                    ""
                ]);

                summaryRow.eachCell((cell) => {
                    cell.font = { bold: true };
                    cell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "E8F0FE" },
                    };
                    cell.border = {
                        top: { style: "thin" },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" },
                    };
                    cell.alignment = {
                        horizontal: "center",
                        vertical: "middle",
                    };
                });
            }

            // Column Widths
            worksheet.columns = [
                { width: 8 },
                { width: 16 },
                { width: 15 },
                { width: 15 },
                { width: 12 },
                { width: 18 },
                { width: 14 },
                { width: 14 },
                { width: 14 },
                { width: 16 },
                { width: 18 },
                { width: 16 },
                { width: 16 },
                { width: 14 },
                { width: 12 }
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
            saveAs(blob, `Tyre_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report. Please try again.');
        }
    };

    // Handle View Tyre Details
    const handleViewTyre = (tyre) => {
        setSelectedTyre(tyre);
        setShowTyreDetails(true);
        setDropdownOpen(null);
    };

    const tabs = [
        { id: 'all', label: 'All Tyres' },
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: 'week', label: 'This Week' },
        { id: 'month', label: 'This Month' }
    ];

    // Tyre Card Component
    const TyreCard = ({ tyre }) => {
        const statusConfig = getStatusBadge(tyre.status);
        const conditionColor = tyre.conditionColor;
        const isCritical = tyre.condition === 'Critical' || tyre.condition === 'Poor';

        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-800/40 flex items-center justify-center flex-shrink-0">
                                <Circle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{tyre.serialNumber}</h3>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{tyre.brand}</span>
                                    <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{tyre.model}</span>
                                    <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{tyre.size}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${statusConfig.color}`}>
                                {statusConfig.icon}
                                {statusConfig.label}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${conditionColor}`}>
                                {tyre.condition}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-xs">
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <Truck className="w-3.5 h-3.5" />
                                <span>{tyre.vehicle}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <MapPin className="w-3.5 h-3.5" />
                                <span>{tyre.position}</span>
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <Gauge className="w-3.5 h-3.5" />
                                <span>{tyre.odometerReading} km</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{tyre.age}</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Tread Depth</p>
                            <p className={`text-sm font-semibold ${isCritical ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                {tyre.treadDepth} mm
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Pressure</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                {tyre.pressure} PSI
                            </p>
                            <p className="text-[10px] text-slate-400">Rec: {tyre.recommendedPressure} PSI</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Cost</p>
                            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(tyre.purchaseCost)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Purchased:</span>
                            <span className="text-slate-700 dark:text-slate-300">{formatDate(tyre.purchaseDate)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handleViewTyre(tyre)}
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
                                Tyre Details
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Condition
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Pressure
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Tread
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Age
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Odometer
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredTyres.map((tyre) => {
                            const statusConfig = getStatusBadge(tyre.status);
                            return (
                                <tr key={tyre.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${statusConfig.color}`}>
                                                    {statusConfig.icon}
                                                    {statusConfig.label}
                                                </span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">{tyre.serialNumber}</span>
                                            </div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                {tyre.brand} • {tyre.model} • {tyre.size}
                                            </div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                {tyre.vehicle} • Position: {tyre.position}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${tyre.conditionColor}`}>
                                            {tyre.condition}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="text-sm font-medium text-slate-900 dark:text-white">{tyre.pressure} PSI</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">Rec: {tyre.recommendedPressure} PSI</div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="text-sm font-medium text-slate-900 dark:text-white">{tyre.treadDepth} mm</div>
                                            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${tyre.treadDepth <= 2 ? 'bg-red-500' : tyre.treadDepth <= 4 ? 'bg-orange-500' : tyre.treadDepth <= 6 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                                                    style={{ width: `${(tyre.treadDepth / 10) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-sm text-slate-700 dark:text-slate-300">{tyre.age}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{formatDate(tyre.purchaseDate)}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <div className="text-sm text-slate-700 dark:text-slate-300">{tyre.odometerReading} km</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">{formatCurrency(tyre.purchaseCost)}</div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => handleViewTyre(tyre)}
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

    // Tyre Details Modal
    const TyreDetailsModal = () => {
        if (!selectedTyre) return null;
        const statusConfig = getStatusBadge(selectedTyre.status);

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                    <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                                <Circle className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tyre Details</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedTyre.serialNumber}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowTyreDetails(false)}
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
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Tread Depth</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedTyre.treadDepth} mm</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Pressure</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedTyre.pressure} PSI</p>
                                <p className="text-xs text-slate-500">Rec: {selectedTyre.recommendedPressure} PSI</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Cost</p>
                                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedTyre.purchaseCost)}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Condition</p>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${selectedTyre.conditionColor}`}>
                                    {selectedTyre.condition}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Circle className="w-4 h-4 text-blue-500" />
                                    Basic Information
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Serial Number</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.serialNumber}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Brand</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.brand}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Model</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.model}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Size</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.size}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Status</span>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                                            {statusConfig.icon}
                                            {statusConfig.label}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-blue-500" />
                                    Installation Details
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Vehicle</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.vehicle}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Position</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.position}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Odometer Reading</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.odometerReading} km</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-blue-500" />
                                    Purchase Details
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Purchase Date</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatDate(selectedTyre.purchaseDate)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Purchase Cost</span>
                                        <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedTyre.purchaseCost)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Age</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.age}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Gauge className="w-4 h-4 text-blue-500" />
                                    Technical Specifications
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Tread Depth</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.treadDepth} mm</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Recommended Pressure</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.recommendedPressure} PSI</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Current Pressure</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTyre.pressure} PSI</span>
                                    </div>
                                </div>
                            </div>

                            {selectedTyre.notes && selectedTyre.notes !== 'NA' && (
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-blue-500" />
                                        Notes
                                    </h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{selectedTyre.notes}</p>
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
                    <p className="text-slate-600 dark:text-slate-400">Loading tyre data...</p>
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
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Error loading tyre data</h3>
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
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tyre Management</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={filteredTyres.length === 0}
                        >
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-3">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Tyres</span>
                            <Circle className="w-4 h-4 text-blue-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{stats.totalTyres}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Investment</span>
                            <DollarSign className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(stats.totalInvestment)}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Avg Cost</span>
                            <TrendingUp className="w-4 h-4 text-purple-500" />
                        </div>
                        <p className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">{formatCurrency(stats.avgCost)}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Avg Tread</span>
                            <Gauge className="w-4 h-4 text-indigo-500" />
                        </div>
                        <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">{stats.avgTreadDepth.toFixed(1)} mm</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Needs Attention</span>
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                        </div>
                        <p className="text-xl font-bold text-red-600 dark:text-red-400 mt-1">{stats.needsAttention}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Active Vehicles</span>
                            <Car className="w-4 h-4 text-cyan-500" />
                        </div>
                        <p className="text-xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">{stats.activeVehicles}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                    <div className="flex flex-wrap gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                        {tabs.map((tab) => {
                            const tabCount = tab.id === 'all'
                                ? tyres.length
                                : getFilteredTyres().length;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                        }`}
                                >
                                    {tab.label}
                                    <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id
                                            ? 'bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200'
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
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="Grid view"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'list'
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300'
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
                                placeholder="Search tyres by serial, brand, vehicle..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                            />
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="relative">
                                <select
                                    value={vehicleFilter}
                                    onChange={(e) => setVehicleFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                >
                                    <option value="all">All Vehicles</option>
                                    {[...new Set(tyres.map(t => t.vehicle))].filter(v => v && v !== 'N/A').map(v => (
                                        <option key={v} value={v}>{v}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            </div>
                            <div className="relative">
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="warning">Needs Attention</option>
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

                {/* Tyre Display */}
                {filteredTyres.length > 0 ? (
                    viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredTyres.map((tyre) => (
                                <TyreCard key={tyre.id} tyre={tyre} />
                            ))}
                        </div>
                    ) : (
                        <TableView />
                    )
                ) : (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Circle className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No tyres found</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {searchTerm || vehicleFilter !== 'all' || statusFilter !== 'all' ?
                                'Try adjusting your search or filters' : 'No tyres available'}
                        </p>
                    </div>
                )}
            </div>

            {/* Tyre Details Modal */}
            {showTyreDetails && <TyreDetailsModal />}
        </div>
    );
};

export default TyreReport;