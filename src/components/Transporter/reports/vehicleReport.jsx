import React, { useState, useEffect, useRef } from 'react';
import {
    Truck, CheckCircle, AlertCircle, Clock, Search, Filter,
    ChevronDown, Download, Plus, FileText, Star,
    Phone, MapPin, File, Calendar, Eye, MoreVertical,
    LayoutGrid, List, Loader, X, Wrench, Fuel,
    Shield, User, MapPin as MapPinIcon, Building,
    Award, AlertTriangle, Check, ShieldCheck
} from 'lucide-react';
import { useSelector } from 'react-redux';
import vehicleAPI from '../../../api/TvehicleAPI';
import { companyProfileAPI } from '../../../api/companyProfileAPI';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const VehicleReport = () => {
    const [activeTab, setActiveTab] = useState('total');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showVehicleDetails, setShowVehicleDetails] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(null);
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

    // Helper function to calculate days remaining
    const getDaysRemaining = (dateString) => {
        if (!dateString) return null;
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return null;
            const today = new Date();
            const diffTime = date - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays;
        } catch (error) {
            return null;
        }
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

    // Fetch vehicles from API
    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await vehicleAPI.getVehicles(orgId);

                if (response && response.vehicles) {
                    const vehicleData = response.vehicles || [];

                    if (vehicleData.length > 0) {
                        const transformedVehicles = vehicleData.map(vehicle => ({
                            id: vehicle.id || Math.random().toString(36).substring(7),
                            vehicleNumber: vehicle.vehicleNumber || 'N/A',
                            type: vehicle.type || 'N/A',
                            model: vehicle.model || 'N/A',
                            capacity: vehicle.capacity || 'N/A',
                            insuranceExpiry: formatDate(vehicle.insuranceExpiry),
                            insuranceExpiryRaw: vehicle.insuranceExpiry,
                            fitnessExpiry: formatDate(vehicle.fitnessExpiry),
                            fitnessExpiryRaw: vehicle.fitnessExpiry,
                            pucExpiry: formatDate(vehicle.pucExpiry),
                            pucExpiryRaw: vehicle.pucExpiry,
                            lastService: formatDate(vehicle.lastService),
                            nextService: formatDate(vehicle.nextService),
                            nextServiceRaw: vehicle.nextService,
                            driver: vehicle.driver || 'Not Assigned',
                            driverPhone: vehicle.driverPhone || 'N/A',
                            currentLocation: vehicle.currentLocation || 'N/A',
                            fuelEfficiency: vehicle.fuelEfficiency || 'N/A',
                            year: vehicle.year || 'N/A',
                            permitType: vehicle.permitType || 'N/A',
                            status: vehicle.active?.toLowerCase() || 'active',
                            branchName: vehicle.branchName || 'N/A',
                            documents: vehicle.documents || [],
                            maintenanceRequired: vehicle.maintenanceRequired || false
                        }));

                        setVehicles(transformedVehicles);
                    } else {
                        setVehicles([]);
                        setError('No vehicles found');
                    }
                } else {
                    setError('Failed to fetch vehicles');
                    setVehicles([]);
                }
            } catch (err) {
                console.error('Error fetching vehicles:', err);
                setError('Error loading vehicles. Please try again.');
                setVehicles([]);
            } finally {
                setLoading(false);
            }
        };

        if (orgId) {
            fetchVehicles();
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

    // Handle Export with Excel formatting
    const handleExport = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Vehicle Report");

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
            // const address = companyProfile?.companyAddresses?.[0]?.billingAddress || "";
            // const phone = companyProfile?.phoneNo || "";
            // const email = companyProfile?.emailAddress || "";
            // const gst = companyProfile?.gstNo || "";

            // Merge Title
            worksheet.mergeCells("B1:M2");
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
            worksheet.mergeCells("A6:M6");
            const reportCell = worksheet.getCell("A6");
            reportCell.value = "VEHICLE MANAGEMENT REPORT";
            reportCell.font = {
                size: 16,
                bold: true,
                color: { argb: "FFFFFF" }
            };
            reportCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "2563EB" }
            };
            reportCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };

            // Headers
            const headers = [
                "S.No",
                "Vehicle Number",
                "Type",
                "Model",
                "Capacity",
                "Driver",
                "Location",
                "Status",
                "Insurance Expiry",
                "Fitness Expiry",
                "PUC Expiry",
                "Next Service",
                "Branch"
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
            if (filteredVehicles.length === 0) {
                const emptyRow = worksheet.addRow(['No vehicle records found', '', '', '', '', '', '', '', '', '', '', '', '']);
                emptyRow.getCell(1).alignment = { horizontal: 'center' };
                worksheet.mergeCells(`A${worksheet.rowCount}:M${worksheet.rowCount}`);
            } else {
                filteredVehicles.forEach((item, index) => {
                    const row = worksheet.addRow([
                        index + 1,
                        item.vehicleNumber || 'N/A',
                        item.type || 'N/A',
                        item.model || 'N/A',
                        item.capacity || 'N/A',
                        item.driver || 'N/A',
                        item.currentLocation || 'N/A',
                        item.status || 'N/A',
                        item.insuranceExpiry || 'N/A',
                        item.fitnessExpiry || 'N/A',
                        item.pucExpiry || 'N/A',
                        item.nextService || 'N/A',
                        item.branchName || 'N/A'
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
                            horizontal: col === 1 || col === 8 ? "center" : "left",
                        };
                    });
                });

                // Summary Row
                const totalActive = filteredVehicles.filter(v => v.status === 'active').length;
                const totalMaintenance = filteredVehicles.filter(v => v.status === 'maintenance' || v.maintenanceRequired).length;
                const totalExpiring = filteredVehicles.filter(v => {
                    const days = getDaysRemaining(v.insuranceExpiryRaw);
                    return days !== null && days <= 30;
                }).length;

                const summaryRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    `Active: ${totalActive}`,
                    `Maintenance: ${totalMaintenance}`,
                    `Expiring: ${totalExpiring}`,
                    "",
                    "",
                    ""
                ]);

                summaryRow.eachCell((cell) => {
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
                    cell.alignment = {
                        horizontal: "center",
                        vertical: "middle",
                    };
                });
            }

            // Column Widths
            worksheet.columns = [
                { width: 8 },
                { width: 18 },
                { width: 14 },
                { width: 18 },
                { width: 14 },
                { width: 20 },
                { width: 20 },
                { width: 14 },
                { width: 18 },
                { width: 18 },
                { width: 16 },
                { width: 18 },
                { width: 18 }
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
            saveAs(blob, `Vehicle_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report. Please try again.');
        }
    };

    // Handle View Vehicle Details
    const handleViewVehicle = (vehicle) => {
        setSelectedVehicle(vehicle);
        setShowVehicleDetails(true);
        setDropdownOpen(null);
    };

    // Handle Menu Actions
    const handleMenuAction = (vehicle, action) => {
        setDropdownOpen(null);
        switch (action) {
            case 'view':
                handleViewVehicle(vehicle);
                break;
            case 'edit':
                console.log('Edit vehicle:', vehicle);
                break;
            case 'delete':
                if (window.confirm(`Are you sure you want to delete ${vehicle.vehicleNumber}?`)) {
                    console.log('Delete vehicle:', vehicle);
                }
                break;
            default:
                break;
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            active: {
                color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
                icon: <CheckCircle className="w-3 h-3" />
            },
            maintenance: {
                color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
                icon: <Wrench className="w-3 h-3" />
            },
            expiring: {
                color: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
                icon: <AlertCircle className="w-3 h-3" />
            }
        };
        return config[status] || config.active;
    };

    const getTabCount = (tab) => {
        switch (tab) {
            case 'total': return vehicles.length;
            case 'active': return vehicles.filter(v => v.status === 'active').length;
            case 'maintenance': return vehicles.filter(v => v.status === 'maintenance' || v.maintenanceRequired).length;
            case 'expiring': return vehicles.filter(v => {
                const days = getDaysRemaining(v.insuranceExpiryRaw);
                return days !== null && days <= 30;
            }).length;
            default: return 0;
        }
    };

    const filteredVehicles = vehicles.filter(vehicle => {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = vehicle.vehicleNumber?.toLowerCase().includes(searchLower) ||
            vehicle.model?.toLowerCase().includes(searchLower) ||
            vehicle.driver?.toLowerCase().includes(searchLower);

        let matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;

        // Special handling for expiring filter
        if (statusFilter === 'expiring') {
            const days = getDaysRemaining(vehicle.insuranceExpiryRaw);
            matchesStatus = days !== null && days <= 30;
        }

        const matchesTab = activeTab === 'total' ||
            (activeTab === 'active' && vehicle.status === 'active') ||
            (activeTab === 'maintenance' && (vehicle.status === 'maintenance' || vehicle.maintenanceRequired)) ||
            (activeTab === 'expiring' && getDaysRemaining(vehicle.insuranceExpiryRaw) !== null && getDaysRemaining(vehicle.insuranceExpiryRaw) <= 30);

        return matchesSearch && matchesStatus && matchesTab;
    });

    const tabs = [
        { id: 'total', label: 'Total Vehicles', icon: <Truck className="w-4 h-4" /> },
        { id: 'active', label: 'Active Vehicles', icon: <CheckCircle className="w-4 h-4" /> },
        { id: 'maintenance', label: 'Under Maintenance', icon: <Wrench className="w-4 h-4" /> },
        { id: 'expiring', label: 'Documents Expiring', icon: <AlertCircle className="w-4 h-4" /> }
    ];

    // Grid View Card
    const GridCard = ({ vehicle }) => {
        const daysRemaining = getDaysRemaining(vehicle.insuranceExpiryRaw);
        const isExpiring = daysRemaining !== null && daysRemaining <= 30;

        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 flex items-center justify-center flex-shrink-0">
                                <Truck className="w-5 h-5 text-blue-700 dark:text-blue-300" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{vehicle.vehicleNumber}</h3>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{vehicle.model}</span>
                                    <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{vehicle.type}</span>
                                    <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{vehicle.capacity}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${getStatusBadge(vehicle.status)?.color || 'bg-slate-100 text-slate-800'}`}>
                                {getStatusBadge(vehicle.status)?.icon}
                                {vehicle.status?.charAt(0).toUpperCase() + vehicle.status?.slice(1) || 'Unknown'}
                            </span>
                            {isExpiring && (
                                <span className="text-[10px] text-red-600 dark:text-red-400 font-medium">
                                    {daysRemaining} days remaining
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-xs">
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <User className="w-3.5 h-3.5" />
                                <span>{vehicle.driver}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <MapPinIcon className="w-3.5 h-3.5" />
                                <span>{vehicle.currentLocation}</span>
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <Fuel className="w-3.5 h-3.5" />
                                <span>{vehicle.fuelEfficiency} km/pl</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                <span className={isExpiring ? 'text-rose-600 dark:text-rose-400 font-medium' : ''}>
                                    Insurance: {vehicle.insuranceExpiry}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Next Service:</span>
                            <span className="text-slate-700 dark:text-slate-300">{vehicle.nextService}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handleViewVehicle(vehicle)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                aria-label="View details"
                            >
                                <Eye className="w-3.5 h-3.5" />
                            </button>
                            <div className="relative">
                                <button
                                    onClick={() => setDropdownOpen(dropdownOpen === vehicle.id ? null : vehicle.id)}
                                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                    aria-label="More options"
                                >
                                    <MoreVertical className="w-3.5 h-3.5" />
                                </button>
                                {dropdownOpen === vehicle.id && (
                                    <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-50">
                                        <button
                                            onClick={() => handleMenuAction(vehicle, 'view')}
                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => handleMenuAction(vehicle, 'edit')}
                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Edit Vehicle
                                        </button>
                                        <button
                                            onClick={() => handleMenuAction(vehicle, 'delete')}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 border-t border-slate-100 dark:border-slate-700"
                                        >
                                            <X className="w-4 h-4" />
                                            Delete Vehicle
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Table View
    const TableView = () => (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Vehicle
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Driver
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Location
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Insurance Expiry
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Next Service
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredVehicles.map((vehicle) => {
                            const daysRemaining = getDaysRemaining(vehicle.insuranceExpiryRaw);
                            const isExpiring = daysRemaining !== null && daysRemaining <= 30;

                            return (
                                <tr key={vehicle.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 flex items-center justify-center flex-shrink-0">
                                                <Truck className="w-4 h-4 text-blue-700 dark:text-blue-300" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-slate-900 dark:text-white">{vehicle.vehicleNumber}</div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">{vehicle.model} • {vehicle.type}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(vehicle.status)?.color || 'bg-slate-100 text-slate-800'}`}>
                                            {getStatusBadge(vehicle.status)?.icon}
                                            {vehicle.status?.charAt(0).toUpperCase() + vehicle.status?.slice(1) || 'Unknown'}
                                        </span>
                                        {isExpiring && (
                                            <div className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">
                                                {daysRemaining} days remaining
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-sm text-slate-700 dark:text-slate-300">{vehicle.driver}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{vehicle.driverPhone}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-sm text-slate-700 dark:text-slate-300">{vehicle.currentLocation}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Cap: {vehicle.capacity}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-sm font-medium ${isExpiring ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                            {vehicle.insuranceExpiry}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-sm text-slate-700 dark:text-slate-300">{vehicle.nextService}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Fuel: {vehicle.fuelEfficiency} km/pl</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => handleViewVehicle(vehicle)}
                                                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                                aria-label="View details"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setDropdownOpen(dropdownOpen === vehicle.id ? null : vehicle.id)}
                                                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                                    aria-label="More options"
                                                >
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                                {dropdownOpen === vehicle.id && (
                                                    <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-50">
                                                        <button
                                                            onClick={() => handleMenuAction(vehicle, 'view')}
                                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                            View Details
                                                        </button>
                                                        <button
                                                            onClick={() => handleMenuAction(vehicle, 'edit')}
                                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                                        >
                                                            <FileText className="w-4 h-4" />
                                                            Edit Vehicle
                                                        </button>
                                                        <button
                                                            onClick={() => handleMenuAction(vehicle, 'delete')}
                                                            className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 border-t border-slate-100 dark:border-slate-700"
                                                        >
                                                            <X className="w-4 h-4" />
                                                            Delete Vehicle
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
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

    // Vehicle Details Modal
    const VehicleDetailsModal = () => {
        if (!selectedVehicle) return null;

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                    <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                                <Truck className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Vehicle Details</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedVehicle.vehicleNumber}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowVehicleDetails(false)}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                            aria-label="Close details"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 flex items-center justify-center">
                                <Truck className="w-8 h-8 text-blue-700 dark:text-blue-300" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedVehicle.vehicleNumber}</h3>
                                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                    <span>{selectedVehicle.model}</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{selectedVehicle.type}</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{selectedVehicle.year}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <Truck className="w-4 h-4" />
                                        Vehicle Information
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Type</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.type}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Model</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.model}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Capacity</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.capacity}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Year</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.year}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Permit Type</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.permitType}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Fuel Efficiency</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.fuelEfficiency} km/pl</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <User className="w-4 h-4" />
                                        Driver Information
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Driver Name</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.driver}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Phone</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.driverPhone}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        Document Expiry
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Insurance</span>
                                            <span className={`text-sm font-medium ${getDaysRemaining(selectedVehicle.insuranceExpiryRaw) <= 30 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                                                {selectedVehicle.insuranceExpiry}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Fitness</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.fitnessExpiry}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">PUC</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.pucExpiry}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <Wrench className="w-4 h-4" />
                                        Service Information
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Last Service</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.lastService}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Next Service</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.nextService}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <MapPinIcon className="w-4 h-4" />
                                        Location
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Current Location</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.currentLocation}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Branch</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedVehicle.branchName}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {selectedVehicle.documents && selectedVehicle.documents.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                    <File className="w-4 h-4" />
                                    Documents
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedVehicle.documents.map((doc, index) => (
                                        <div key={index} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs flex items-center gap-2">
                                            <File className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                            <span className="font-medium text-slate-700 dark:text-slate-300">{doc.documentType}</span>
                                            <span className="text-slate-500 dark:text-slate-400">{doc.fileName}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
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
                    <p className="text-slate-600 dark:text-slate-400">Loading vehicles...</p>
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
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Error loading vehicles</h3>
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
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Vehicle Management</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Total Vehicles: {vehicles.length}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={filteredVehicles.length === 0}
                        >
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                    <div className="flex flex-wrap gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                                <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id
                                        ? 'bg-indigo-200 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-200'
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                    }`}>
                                    {getTabCount(tab.id)}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* View Toggle */}
                    <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'grid'
                                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="Grid view"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'list'
                                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="List view"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search by vehicle number, model, driver..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="maintenance">Under Maintenance</option>
                                <option value="expiring">Documents Expiring</option>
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

                {/* Vehicle Display */}
                {filteredVehicles.length > 0 ? (
                    viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredVehicles.map((vehicle) => (
                                <GridCard key={vehicle.id} vehicle={vehicle} />
                            ))}
                        </div>
                    ) : (
                        <TableView />
                    )
                ) : (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Truck className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No vehicles found</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search or filters' : 'No vehicles available'}
                        </p>
                    </div>
                )}
            </div>

            {/* Vehicle Details Modal */}
            {showVehicleDetails && <VehicleDetailsModal />}
        </div>
    );
};

export default VehicleReport;