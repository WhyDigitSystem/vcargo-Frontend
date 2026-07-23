import React, { useState, useEffect, useRef } from 'react';
import {
    Users, UserCheck, UserX, Calendar, Search, Filter,
    ChevronDown, Download, Plus, FileText, Star,
    Phone, MapPin, File, AlertCircle, CheckCircle,
    Upload, Eye, MoreVertical, UserPlus, Clock,
    LayoutGrid, List, Loader, X
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import driverAPI from '../../../api/TdriverAPI';
import { useSelector } from 'react-redux';
import { companyProfileAPI } from '../../../api/companyProfileAPI';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const DriverReports = () => {
    const [activeTab, setActiveTab] = useState('total');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showDriverDetails, setShowDriverDetails] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [companyProfile, setCompanyProfile] = useState(null);
    const dropdownRef = useRef(null);

    const { user } = useSelector((state) => state.auth);
    const orgId = user?.orgId;
    const userId = user?.usersId;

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

    // Helper function to extract rating from performance string
    const extractRating = (performance) => {
        if (!performance) return 0;
        const match = performance.match(/^([\d.]+)/);
        return match ? parseFloat(match[1]) : 0;
    };

    // Helper function to get document types
    const getDocumentTypes = (documents) => {
        if (!documents || !Array.isArray(documents)) return [];
        return documents.map(doc => {
            if (doc.documentType === 'DL') return 'DL';
            if (doc.documentType === 'AADHAR') return 'AADHAR';
            if (doc.documentType === 'PHOTO') return 'PHOTO';
            return doc.documentType;
        });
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

    // Fetch drivers from API
    useEffect(() => {
        const fetchDrivers = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await driverAPI.getDrivers(orgId);

                if (response && response.drivers) {
                    const driverData = response.drivers || [];

                    if (driverData.length > 0) {
                        const transformedDrivers = driverData.map(driver => ({
                            id: driver.id || Math.random().toString(36).substring(7),
                            name: driver.name || 'Unknown',
                            experience: driver.experience ? `${driver.experience} years` : 'N/A',
                            joinedDate: formatDate(driver.joinedDate),
                            status: driver.status?.toLowerCase() || 'active',
                            rating: extractRating(driver.performance),
                            phone: driver.phone || 'N/A',
                            location: driver.currentLocation || driver.address || 'N/A',
                            licenseNumber: driver.licenseNumber || 'N/A',
                            licenseExpiry: formatDate(driver.licenseExpiry),
                            documents: getDocumentTypes(driver.tdriverDocumentsVO || driver.documentObjects || []),
                            email: driver.email || 'N/A',
                            aadharNumber: driver.aadharNumber || 'N/A',
                            address: driver.address || 'N/A',
                            salary: driver.salary || 'N/A',
                            bloodGroup: driver.bloodGroup || 'N/A',
                            emergencyContact: driver.emergencyContact || 'N/A',
                            branchName: driver.branchName || 'N/A',
                            documentsList: driver.tdriverDocumentsVO || driver.documentObjects || []
                        }));

                        setDrivers(transformedDrivers);
                    } else {
                        setDrivers([]);
                        setError('No drivers found');
                    }
                } else {
                    setError('Failed to fetch drivers');
                    setDrivers([]);
                }
            } catch (err) {
                console.error('Error fetching drivers:', err);
                setError('Error loading drivers. Please try again.');
                setDrivers([]);
            } finally {
                setLoading(false);
            }
        };

        if (orgId) {
            fetchDrivers();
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
            const worksheet = workbook.addWorksheet("Driver Report");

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
            worksheet.mergeCells("B1:L2");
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
            worksheet.mergeCells("A6:L6");
            const reportCell = worksheet.getCell("A6");
            reportCell.value = "DRIVER MANAGEMENT REPORT";
            reportCell.font = {
                size: 16,
                bold: true,
                color: { argb: "FFFFFF" }
            };
            reportCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "4F46E5" }
            };
            reportCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };

            // Headers
            const headers = [
                "S.No",
                "Name",
                "Phone",
                "Email",
                "Location",
                "License Number",
                "License Expiry",
                "Status",
                "Rating",
                "Experience",
                "Joined Date",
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
            if (filteredDrivers.length === 0) {
                const emptyRow = worksheet.addRow(['No driver records found', '', '', '', '', '', '', '', '', '', '', '']);
                emptyRow.getCell(1).alignment = { horizontal: 'center' };
                worksheet.mergeCells(`A${worksheet.rowCount}:L${worksheet.rowCount}`);
            } else {
                filteredDrivers.forEach((item, index) => {
                    const row = worksheet.addRow([
                        index + 1,
                        item.name || 'N/A',
                        item.phone || 'N/A',
                        item.email || 'N/A',
                        item.location || 'N/A',
                        item.licenseNumber || 'N/A',
                        item.licenseExpiry || 'N/A',
                        item.status || 'N/A',
                        item.rating || 0,
                        item.experience || 'N/A',
                        item.joinedDate || 'N/A',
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
                            horizontal: col === 1 || col === 9 ? "center" : "left",
                        };
                    });
                });

                // Summary Row
                const totalActive = filteredDrivers.filter(d => d.status === 'active').length;
                const totalLeave = filteredDrivers.filter(d => d.status === 'leave').length;
                const totalExpiring = filteredDrivers.filter(d => d.status === 'expiring').length;
                const avgRating = filteredDrivers.length > 0
                    ? filteredDrivers.reduce((sum, d) => sum + (d.rating || 0), 0) / filteredDrivers.length
                    : 0;

                const summaryRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    `Active: ${totalActive}`,
                    `Avg Rating: ${avgRating.toFixed(1)}`,
                    `Leave: ${totalLeave}`,
                    `Expiring: ${totalExpiring}`,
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
                { width: 22 },
                { width: 16 },
                { width: 22 },
                { width: 20 },
                { width: 18 },
                { width: 16 },
                { width: 14 },
                { width: 12 },
                { width: 16 },
                { width: 16 },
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
            saveAs(blob, `Driver_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report. Please try again.');
        }
    };

    // Handle View Driver Details
    const handleViewDriver = (driver) => {
        setSelectedDriver(driver);
        setShowDriverDetails(true);
        setDropdownOpen(null);
    };

    // Handle Menu Actions
    const handleMenuAction = (driver, action) => {
        setDropdownOpen(null);
        switch (action) {
            case 'view':
                handleViewDriver(driver);
                break;
            case 'edit':
                console.log('Edit driver:', driver);
                break;
            case 'delete':
                if (window.confirm(`Are you sure you want to delete ${driver.name}?`)) {
                    console.log('Delete driver:', driver);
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
            leave: {
                color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
                icon: <Clock className="w-3 h-3" />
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
            case 'total': return drivers.length;
            case 'active': return drivers.filter(d => d.status === 'active').length;
            case 'leave': return drivers.filter(d => d.status === 'leave').length;
            case 'expiring': return drivers.filter(d => d.status === 'expiring').length;
            default: return 0;
        }
    };

    const filteredDrivers = drivers.filter(driver => {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = driver.name?.toLowerCase().includes(searchLower) ||
            driver.phone?.includes(searchTerm) ||
            driver.licenseNumber?.includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || driver.status === statusFilter;
        const matchesTab = activeTab === 'total' || driver.status === activeTab;
        return matchesSearch && matchesStatus && matchesTab;
    });

    const tabs = [
        { id: 'total', label: 'Total Drivers', icon: <Users className="w-4 h-4" /> },
        { id: 'active', label: 'Active Drivers', icon: <UserCheck className="w-4 h-4" /> },
        { id: 'leave', label: 'Leave', icon: <UserX className="w-4 h-4" /> },
        { id: 'expiring', label: 'Licenses Expiring', icon: <Calendar className="w-4 h-4" /> }
    ];

    // Grid View Card
    const GridCard = ({ driver }) => (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
            <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/40 dark:to-indigo-800/40 flex items-center justify-center flex-shrink-0">
                            <span className="text-base font-semibold text-indigo-700 dark:text-indigo-300">
                                {driver.name?.charAt(0) || 'D'}
                            </span>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{driver.name}</h3>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                <span>{driver.experience}</span>
                                <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                <span>Joined: {driver.joinedDate}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${getStatusBadge(driver.status)?.color || 'bg-slate-100 text-slate-800'}`}>
                            {getStatusBadge(driver.status)?.icon}
                            {driver.status?.charAt(0).toUpperCase() + driver.status?.slice(1) || 'Unknown'}
                        </span>
                        <div className="flex items-center gap-0.5 text-xs text-amber-500 dark:text-amber-400">
                            <Star className="w-3 h-3 fill-current" />
                            <span className="font-medium text-slate-700 dark:text-slate-300">{driver.rating}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-xs">
                    <div>
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                            <Phone className="w-3.5 h-3.5" />
                            <span>{driver.phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{driver.location}</span>
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                            <File className="w-3.5 h-3.5" />
                            <span>{driver.documents?.join(', ') || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            <span className="text-rose-600 dark:text-rose-400 font-medium">{driver.licenseExpiry}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-slate-500 dark:text-slate-400">License:</span>
                        <code className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-[10px] font-mono text-slate-700 dark:text-slate-300">
                            {driver.licenseNumber}
                        </code>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => handleViewDriver(driver)}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                            aria-label="View details"
                        >
                            <Eye className="w-3.5 h-3.5" />
                        </button>
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setDropdownOpen(dropdownOpen === driver.id ? null : driver.id)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                aria-label="More options"
                            >
                                <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                            {dropdownOpen === driver.id && (
                                <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-50">
                                    <button
                                        onClick={() => handleMenuAction(driver, 'view')}
                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                    >
                                        <Eye className="w-4 h-4" />
                                        View Details
                                    </button>
                                    <button
                                        onClick={() => handleMenuAction(driver, 'edit')}
                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Edit Driver
                                    </button>
                                    <button
                                        onClick={() => handleMenuAction(driver, 'delete')}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 border-t border-slate-100 dark:border-slate-700"
                                    >
                                        <X className="w-4 h-4" />
                                        Delete Driver
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Table View
    const TableView = () => (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Driver
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Contact
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Location
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                License
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Expiry
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Rating
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredDrivers.map((driver) => (
                            <tr key={driver.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/40 dark:to-indigo-800/40 flex items-center justify-center flex-shrink-0">
                                            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                                                {driver.name?.charAt(0) || 'D'}
                                            </span>
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-slate-900 dark:text-white">{driver.name}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">{driver.experience}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(driver.status)?.color || 'bg-slate-100 text-slate-800'}`}>
                                        {getStatusBadge(driver.status)?.icon}
                                        {driver.status?.charAt(0).toUpperCase() + driver.status?.slice(1) || 'Unknown'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="text-sm text-slate-700 dark:text-slate-300">{driver.phone}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">{driver.documents?.join(', ') || 'N/A'}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="text-sm text-slate-700 dark:text-slate-300">{driver.location}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">Joined: {driver.joinedDate}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <code className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs font-mono text-slate-700 dark:text-slate-300">
                                        {driver.licenseNumber}
                                    </code>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-sm font-medium ${driver.status === 'expiring'
                                        ? 'text-rose-600 dark:text-rose-400'
                                        : 'text-slate-700 dark:text-slate-300'
                                        }`}>
                                        {driver.licenseExpiry}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-1">
                                        <Star className="w-4 h-4 fill-current text-amber-500 dark:text-amber-400" />
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{driver.rating}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-1">
                                        <button
                                            onClick={() => handleViewDriver(driver)}
                                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                            aria-label="View details"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                        <div className="relative">
                                            <button
                                                onClick={() => setDropdownOpen(dropdownOpen === driver.id ? null : driver.id)}
                                                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                                                aria-label="More options"
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                            {dropdownOpen === driver.id && (
                                                <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-50">
                                                    <button
                                                        onClick={() => handleMenuAction(driver, 'view')}
                                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        View Details
                                                    </button>
                                                    <button
                                                        onClick={() => handleMenuAction(driver, 'edit')}
                                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                                    >
                                                        <FileText className="w-4 h-4" />
                                                        Edit Driver
                                                    </button>
                                                    <button
                                                        onClick={() => handleMenuAction(driver, 'delete')}
                                                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 border-t border-slate-100 dark:border-slate-700"
                                                    >
                                                        <X className="w-4 h-4" />
                                                        Delete Driver
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // Driver Details Modal
    const DriverDetailsModal = () => {
        if (!selectedDriver) return null;

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                    <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
                                <Users className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Driver Details</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedDriver.name}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowDriverDetails(false)}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                            aria-label="Close details"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/40 dark:to-indigo-800/40 flex items-center justify-center">
                                <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                                    {selectedDriver.name?.charAt(0) || 'D'}
                                </span>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedDriver.name}</h3>
                                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                    <span>{selectedDriver.experience}</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>Joined: {selectedDriver.joinedDate}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone</label>
                                    <p className="text-sm text-slate-900 dark:text-white">{selectedDriver.phone}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</label>
                                    <p className="text-sm text-slate-900 dark:text-white">{selectedDriver.email}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Location</label>
                                    <p className="text-sm text-slate-900 dark:text-white">{selectedDriver.location}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Address</label>
                                    <p className="text-sm text-slate-900 dark:text-white">{selectedDriver.address}</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">License Number</label>
                                    <p className="text-sm text-slate-900 dark:text-white font-mono">{selectedDriver.licenseNumber}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">License Expiry</label>
                                    <p className="text-sm text-rose-600 dark:text-rose-400 font-medium">{selectedDriver.licenseExpiry}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Blood Group</label>
                                    <p className="text-sm text-slate-900 dark:text-white">{selectedDriver.bloodGroup}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Emergency Contact</label>
                                    <p className="text-sm text-slate-900 dark:text-white">{selectedDriver.emergencyContact}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Documents</h4>
                            <div className="flex flex-wrap gap-2">
                                {selectedDriver.documentsList && selectedDriver.documentsList.length > 0 ? (
                                    selectedDriver.documentsList.map((doc, index) => (
                                        <div key={index} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs">
                                            <span className="font-medium text-slate-700 dark:text-slate-300">{doc.documentType}</span>
                                            <span className="text-slate-500 dark:text-slate-400 ml-2">{doc.fileName}</span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-slate-500 dark:text-slate-400">No documents available</p>
                                )}
                            </div>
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
                    <p className="text-slate-600 dark:text-slate-400">Loading drivers...</p>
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
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Error loading drivers</h3>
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
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Driver Management</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Total Drivers: {drivers.length}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={filteredDrivers.length === 0}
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
                            placeholder="Search by name, phone, license number..."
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
                                <option value="leave">Leave</option>
                                <option value="expiring">Expiring</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                        </div>
                        <button
                            onClick={() => setShowFilterModal(true)}
                            className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            aria-label="Filter"
                        >
                            <Filter className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Driver Display */}
                {filteredDrivers.length > 0 ? (
                    viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredDrivers.map((driver) => (
                                <GridCard key={driver.id} driver={driver} />
                            ))}
                        </div>
                    ) : (
                        <TableView />
                    )
                ) : (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No drivers found</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search or filters' : 'No drivers available'}
                        </p>
                    </div>
                )}
            </div>

            {/* Driver Details Modal */}
            {showDriverDetails && <DriverDetailsModal />}

            {/* Filter Modal */}
            {showFilterModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl max-w-md w-full">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Filter Drivers</h2>
                            <button
                                onClick={() => setShowFilterModal(false)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                                aria-label="Close filter"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="leave">Leave</option>
                                    <option value="expiring">Expiring</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Search</label>
                                <input
                                    type="text"
                                    placeholder="Search by name, phone, license..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="flex items-center gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
                                <button
                                    onClick={() => {
                                        setStatusFilter('all');
                                        setSearchTerm('');
                                        setShowFilterModal(false);
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                                >
                                    Clear Filters
                                </button>
                                <button
                                    onClick={() => setShowFilterModal(false)}
                                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DriverReports;