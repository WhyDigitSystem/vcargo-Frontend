import React, { useState, useEffect, useRef } from 'react';
import {
    Calendar, Clock, MapPin, Truck, User, Search, Filter,
    ChevronDown, Download, Plus, Eye, MoreVertical,
    LayoutGrid, List, Loader, X, AlertCircle,
    CheckCircle, TrendingUp, TrendingDown, DollarSign,
    Navigation, ArrowRight, Play, Pause, StopCircle,
    Calendar as CalendarIcon, Star, Users, Package,
    Fuel, CreditCard, FileText, Settings, Route,
    BarChart3, Activity, Timer, Award
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { tripAPI } from '../../../api/TtripAPI';
import { companyProfileAPI } from '../../../api/companyProfileAPI';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const TripReport = () => {
    const [activeTab, setActiveTab] = useState('today');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [vehicleFilter, setVehicleFilter] = useState('all');
    const [driverFilter, setDriverFilter] = useState('all');
    const [customerFilter, setCustomerFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showTripDetails, setShowTripDetails] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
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

    // Helper function to format time
    const formatTime = (timeString) => {
        if (!timeString) return 'N/A';
        try {
            const [hours, minutes] = timeString.split(':');
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const hour12 = hour % 12 || 12;
            return `${hour12}:${minutes} ${ampm}`;
        } catch (error) {
            return timeString;
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            scheduled: {
                color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
                icon: <Clock className="w-3 h-3" />,
                label: 'Scheduled',
                bg: 'bg-blue-500'
            },
            in_progress: {
                color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
                icon: <Play className="w-3 h-3" />,
                label: 'In Progress',
                bg: 'bg-emerald-500'
            },
            completed: {
                color: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800',
                icon: <CheckCircle className="w-3 h-3" />,
                label: 'Completed',
                bg: 'bg-green-500'
            },
            cancelled: {
                color: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
                icon: <X className="w-3 h-3" />,
                label: 'Cancelled',
                bg: 'bg-red-500'
            }
        };
        return config[status] || config.scheduled;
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

    // Fetch trips from API
    useEffect(() => {
        const fetchTrips = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await tripAPI.getAllTrips(orgId);

                if (response && response.status && response.paramObjectsMap?.trip) {
                    const tripData = response.paramObjectsMap.trip || [];

                    if (tripData.length > 0) {
                        const transformedTrips = tripData.map(trip => ({
                            id: trip.id || Math.random().toString(36).substring(7),
                            tripNumber: trip.tripNumber || `TRIP-${trip.id || Math.random().toString(36).substring(5)}`,
                            status: trip.status || 'scheduled',
                            source: trip.source || 'N/A',
                            destination: trip.destination || 'N/A',
                            distance: trip.distance || 0,
                            revenue: trip.revenue || 0,
                            customer: trip.customer?.customerName || trip.customerName || 'N/A',
                            customerDetails: trip.customer || null,
                            vehicle: trip.vehicle?.vehicleNumber || trip.vehicleNumber || 'N/A',
                            vehicleDetails: trip.vehicle || null,
                            driver: trip.driver?.name || trip.driverName || 'N/A',
                            driverDetails: trip.driver || null,
                            driverPhone: trip.driver?.phone || trip.driverPhone || 'N/A',
                            startDate: trip.startDate || '',
                            startTime: formatTime(trip.startTime),
                            endDate: trip.endDate || '',
                            endTime: formatTime(trip.endTime),
                            estimatedDuration: trip.estimatedDuration || 'N/A',
                            progress: trip.status === 'completed' ? 100 : trip.status === 'in_progress' ? 50 : 0,
                            tripType: trip.tripType || 'N/A',
                            goodsType: trip.goodsType || 'N/A',
                            weight: trip.goodsWeight || 0,
                            goodsValue: trip.goodsValue || 0,
                            tripCost: trip.tripCost || 0,
                            fuelCost: trip.fuelCost || 0,
                            tollCharges: trip.tollCharges || 0,
                            otherExpenses: trip.otherExpenses || 0,
                            profit: trip.profit || 0,
                            notes: trip.notes || '',
                            waypoints: trip.waypoints?.map(wp => wp.location) || [],
                            waypointsDetails: trip.waypoints || [],
                            invoiceNo: trip.invoiceNo || '',
                            branchName: trip.branchName || 'N/A'
                        }));

                        setTrips(transformedTrips);
                    } else {
                        setTrips([]);
                        setError('No trips found');
                    }
                } else {
                    setError('Failed to fetch trips');
                    setTrips([]);
                }
            } catch (err) {
                console.error('Error fetching trips:', err);
                setError('Error loading trips. Please try again.');
                setTrips([]);
            } finally {
                setLoading(false);
            }
        };

        if (orgId) {
            fetchTrips();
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

    const getTabCount = (tab) => {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const thisWeekStart = new Date(today);
        thisWeekStart.setDate(today.getDate() - today.getDay());

        const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

        switch (tab) {
            case 'today':
                return trips.filter(t => t.startDate === todayStr).length;
            case 'yesterday':
                return trips.filter(t => t.startDate === yesterdayStr).length;
            case 'week':
                return trips.filter(t => new Date(t.startDate) >= thisWeekStart).length;
            case 'month':
                return trips.filter(t => new Date(t.startDate) >= thisMonthStart).length;
            default: return trips.length;
        }
    };

    // Calculate statistics
    const calculateStats = () => {
        const filtered = getFilteredTrips();
        const totalDistance = filtered.reduce((sum, t) => sum + (t.distance || 0), 0);
        const totalRevenue = filtered.reduce((sum, t) => sum + (t.revenue || 0), 0);
        const totalTrips = filtered.length;
        const inProgress = filtered.filter(t => t.status === 'in_progress').length;
        const completed = filtered.filter(t => t.status === 'completed').length;
        const scheduled = filtered.filter(t => t.status === 'scheduled').length;
        const totalProfit = filtered.reduce((sum, t) => sum + (t.profit || 0), 0);

        return { totalTrips, inProgress, completed, scheduled, totalDistance, totalRevenue, totalProfit };
    };

    const getFilteredTrips = () => {
        return trips.filter(trip => {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch = trip.tripNumber?.toLowerCase().includes(searchLower) ||
                trip.customer?.toLowerCase().includes(searchLower) ||
                trip.source?.toLowerCase().includes(searchLower);

            const matchesStatus = statusFilter === 'all' || trip.status === statusFilter;
            const matchesVehicle = vehicleFilter === 'all' || trip.vehicle === vehicleFilter;
            const matchesDriver = driverFilter === 'all' || trip.driver === driverFilter;
            const matchesCustomer = customerFilter === 'all' || trip.customer === customerFilter;

            let matchesDate = true;
            if (dateRange.start && dateRange.end) {
                const tripDate = new Date(trip.startDate);
                const start = new Date(dateRange.start);
                const end = new Date(dateRange.end);
                matchesDate = tripDate >= start && tripDate <= end;
            }

            const today = new Date();
            const todayStr = today.toISOString().split('T')[0];
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            let matchesTab = true;
            switch (activeTab) {
                case 'today':
                    matchesTab = trip.startDate === todayStr;
                    break;
                case 'yesterday':
                    matchesTab = trip.startDate === yesterdayStr;
                    break;
                case 'week': {
                    const weekStart = new Date(today);
                    weekStart.setDate(today.getDate() - today.getDay());
                    matchesTab = trip.startDate && new Date(trip.startDate) >= weekStart;
                    break;
                }
                case 'month': {
                    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                    matchesTab = trip.startDate && new Date(trip.startDate) >= monthStart;
                    break;
                }
                default:
                    matchesTab = true;
            }

            return matchesSearch && matchesStatus && matchesVehicle &&
                matchesDriver && matchesCustomer && matchesDate && matchesTab;
        });
    };

    const filteredTrips = getFilteredTrips();
    const stats = calculateStats();

    // Handle Export with Excel formatting
    const handleExport = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Trip Report");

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
            worksheet.mergeCells("B1:N2");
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
            worksheet.mergeCells("A6:N6");
            const reportCell = worksheet.getCell("A6");
            reportCell.value = "TRIP MANAGEMENT REPORT";
            reportCell.font = {
                size: 16,
                bold: true,
                color: { argb: "FFFFFF" }
            };
            reportCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "7C3AED" }
            };
            reportCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };

            // Headers
            const headers = [
                "S.No",
                "Trip Number",
                "Status",
                "Source",
                "Destination",
                "Distance (km)",
                "Revenue (₹)",
                "Customer",
                "Vehicle",
                "Driver",
                "Start Date",
                "Trip Type",
                "Goods Type",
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
            if (filteredTrips.length === 0) {
                const emptyRow = worksheet.addRow(['No trip records found', '', '', '', '', '', '', '', '', '', '', '', '', '']);
                emptyRow.getCell(1).alignment = { horizontal: 'center' };
                worksheet.mergeCells(`A${worksheet.rowCount}:N${worksheet.rowCount}`);
            } else {
                filteredTrips.forEach((item, index) => {
                    const row = worksheet.addRow([
                        index + 1,
                        item.tripNumber || 'N/A',
                        item.status || 'N/A',
                        item.source || 'N/A',
                        item.destination || 'N/A',
                        item.distance || 0,
                        item.revenue || 0,
                        item.customer || 'N/A',
                        item.vehicle || 'N/A',
                        item.driver || 'N/A',
                        formatDate(item.startDate),
                        item.tripType || 'N/A',
                        item.goodsType || 'N/A',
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
                            horizontal: col >= 6 && col <= 7 ? "right" : "left",
                        };
                    });
                });

                // Summary Row
                const totalTrips = filteredTrips.length;
                const totalRevenue = filteredTrips.reduce((sum, item) => sum + (item.revenue || 0), 0);
                const totalDistance = filteredTrips.reduce((sum, item) => sum + (item.distance || 0), 0);
                const totalProfit = filteredTrips.reduce((sum, item) => sum + (item.profit || 0), 0);
                const totalTripsCost = filteredTrips.reduce((sum, item) => sum + (item.tripCost || 0), 0);

                const summaryRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    totalDistance,
                    totalRevenue,
                    "",
                    "",
                    "",
                    "",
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

                // Add summary labels row
                const summaryLabelsRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "TOTAL",
                    `Trips: ${totalTrips}`,
                    `Profit: ${formatCurrency(totalProfit)}`,
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    ""
                ]);

                summaryLabelsRow.eachCell((cell) => {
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
                { width: 14 },
                { width: 22 },
                { width: 22 },
                { width: 14 },
                { width: 16 },
                { width: 22 },
                { width: 16 },
                { width: 20 },
                { width: 16 },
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
            saveAs(blob, `Trip_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report. Please try again.');
        }
    };

    // Handle View Trip Details
    const handleViewTrip = (trip) => {
        setSelectedTrip(trip);
        setShowTripDetails(true);
        setDropdownOpen(null);
    };

    const tabs = [
        { id: 'yesterday', label: 'Yesterday', icon: <Calendar className="w-4 h-4" /> },
        { id: 'today', label: 'Today', icon: <Calendar className="w-4 h-4" /> },
        { id: 'week', label: 'This Week', icon: <Calendar className="w-4 h-4" /> },
        { id: 'month', label: 'This Month', icon: <Calendar className="w-4 h-4" /> }
    ];

    // Trip Journey Card - Unique card design showing the journey
    const TripJourneyCard = ({ trip }) => {
        const statusConfig = getStatusBadge(trip.status);
        const isActive = trip.status === 'in_progress' || trip.status === 'scheduled';

        return (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                {/* Timeline Header */}
                <div className="relative p-4 pb-0">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <Navigation className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{trip.tripNumber}</h3>
                                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                    <span className="capitalize">{trip.tripType}</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                    <span>{trip.customer}</span>
                                </div>
                            </div>
                        </div>
                        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                            {statusConfig.icon}
                            {statusConfig.label}
                        </span>
                    </div>

                    {/* Journey Path */}
                    <div className="relative mt-3 mb-2">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg px-3 py-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                                    <span className="text-xs text-slate-600 dark:text-slate-300 truncate">{trip.source}</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-center flex-shrink-0 px-2">
                                <div className="relative w-8 h-6">
                                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-indigo-300 dark:bg-indigo-600 -translate-y-1/2" />
                                    <ArrowRight className="w-4 h-4 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                                </div>
                                <span className="text-[10px] text-slate-400 mt-0.5">{trip.distance} km</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg px-3 py-2">
                                    <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                                    <span className="text-xs text-slate-600 dark:text-slate-300 truncate">{trip.destination}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                {isActive && (
                    <div className="px-4 pt-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                            <span>Trip Progress</span>
                            <span>{trip.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                                style={{ width: `${trip.progress || 0}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Trip Details Grid */}
                <div className="grid grid-cols-4 gap-2 p-3 mt-2 border-t border-slate-100 dark:border-slate-700">
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <CalendarIcon className="w-3 h-3" />
                            <span>Date</span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                            {formatDate(trip.startDate)}
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Timer className="w-3 h-3" />
                            <span>Time</span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                            {trip.startTime}
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <User className="w-3 h-3" />
                            <span>Driver</span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5 truncate">
                            {trip.driver}
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Truck className="w-3 h-3" />
                            <span>Vehicle</span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5 truncate">
                            {trip.vehicle}
                        </p>
                    </div>
                </div>

                {/* Revenue & Actions */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-4">
                        <div>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">Revenue</span>
                            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(trip.revenue)}
                            </p>
                        </div>
                        <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
                        <div>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">Profit</span>
                            <p className={`text-sm font-bold ${trip.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                {formatCurrency(trip.profit)}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => handleViewTrip(trip)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-white dark:hover:bg-slate-700"
                            aria-label="View details"
                        >
                            <Eye className="w-4 h-4" />
                        </button>
                        <button
                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-white dark:hover:bg-slate-700"
                            aria-label="More options"
                        >
                            <MoreVertical className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // Trip Details Modal
    const TripDetailsModal = () => {
        if (!selectedTrip) return null;
        const statusConfig = getStatusBadge(selectedTrip.status);

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                    <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <Navigation className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedTrip.tripNumber}</h2>
                                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{selectedTrip.customer}</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                    <span className="capitalize">{selectedTrip.tripType}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                                {statusConfig.icon}
                                {statusConfig.label}
                            </span>
                            <button
                                onClick={() => setShowTripDetails(false)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                                aria-label="Close details"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    <div className="p-6">
                        {/* Journey Overview */}
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-xl p-4 mb-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="text-center">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Source</p>
                                        <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedTrip.source}</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-indigo-400" />
                                    <div className="text-center">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Destination</p>
                                        <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedTrip.destination}</p>
                                    </div>
                                </div>
                                <div className="text-center px-4 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Distance</p>
                                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{selectedTrip.distance} km</p>
                                </div>
                            </div>
                            {selectedTrip.waypoints && selectedTrip.waypoints.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-indigo-200/50 dark:border-indigo-800/50">
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Waypoints</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTrip.waypoints.map((wp, idx) => (
                                            <span key={idx} className="px-2 py-0.5 bg-white dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-300 shadow-sm">
                                                {wp}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Schedule */}
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-indigo-500" />
                                    Schedule
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Start Date</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatDate(selectedTrip.startDate)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Start Time</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.startTime}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Duration</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.estimatedDuration}</span>
                                    </div>
                                    {selectedTrip.invoiceNo && (
                                        <div className="flex justify-between">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Invoice</span>
                                            <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.invoiceNo}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Driver & Vehicle */}
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <User className="w-4 h-4 text-indigo-500" />
                                    Driver & Vehicle
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Driver</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.driver}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Phone</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.driverPhone}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Vehicle</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.vehicle}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Goods Information */}
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Package className="w-4 h-4 text-indigo-500" />
                                    Goods Information
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Goods Type</span>
                                        <span className="text-sm text-slate-900 dark:text-white capitalize">{selectedTrip.goodsType || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Weight</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedTrip.weight} tons</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Goods Value</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatCurrency(selectedTrip.goodsValue)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Financial Details */}
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-indigo-500" />
                                    Financial Details
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Revenue</span>
                                        <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(selectedTrip.revenue)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Trip Cost</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatCurrency(selectedTrip.tripCost)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Fuel Cost</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatCurrency(selectedTrip.fuelCost)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Toll Charges</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatCurrency(selectedTrip.tollCharges)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Other Expenses</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatCurrency(selectedTrip.otherExpenses)}</span>
                                    </div>
                                    <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Profit</span>
                                        <span className={`text-sm font-bold ${selectedTrip.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                            {formatCurrency(selectedTrip.profit)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {selectedTrip.notes && selectedTrip.notes !== 'NA' && (
                            <div className="mt-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-indigo-500" />
                                    Notes
                                </h4>
                                <p className="text-sm text-slate-600 dark:text-slate-400">{selectedTrip.notes}</p>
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
                    <p className="text-slate-600 dark:text-slate-400">Loading trips...</p>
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
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Error loading trips</h3>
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
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Trip Management</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={filteredTrips.length === 0}
                        >
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Stats Cards - Glass morphism style */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-3">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Trips</span>
                            <Navigation className="w-4 h-4 text-indigo-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{stats.totalTrips}</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">In Progress</span>
                            <Play className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{stats.inProgress}</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Completed</span>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                        </div>
                        <p className="text-xl font-bold text-green-600 dark:text-green-400 mt-1">{stats.completed}</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Scheduled</span>
                            <Clock className="w-4 h-4 text-blue-500" />
                        </div>
                        <p className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">{stats.scheduled}</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm col-span-2 lg:col-span-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Distance</span>
                            <TrendingUp className="w-4 h-4 text-purple-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{stats.totalDistance} km</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Revenue</span>
                            <DollarSign className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(stats.totalRevenue)}</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Profit</span>
                            <Award className="w-4 h-4 text-indigo-500" />
                        </div>
                        <p className={`text-xl font-bold mt-1 ${stats.totalProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {formatCurrency(stats.totalProfit)}
                        </p>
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
                                        ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/20'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                                <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id
                                        ? 'bg-white/20 text-white'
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
                                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="Grid view"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'list'
                                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            aria-label="List view"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3 mb-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                            <input
                                type="text"
                                placeholder="Search by trip number, customer, source..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                            />
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="relative">
                                <input
                                    type="date"
                                    value={dateRange.start}
                                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <span className="text-slate-500 dark:text-slate-400">to</span>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={dateRange.end}
                                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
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

                {/* Trip Display */}
                {filteredTrips.length > 0 ? (
                    viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredTrips.map((trip) => (
                                <TripJourneyCard key={trip.id} trip={trip} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30">
                                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Trip
                                            </th>
                                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Route
                                            </th>
                                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Distance
                                            </th>
                                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Revenue
                                            </th>
                                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Driver
                                            </th>
                                            <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                        {filteredTrips.map((trip) => {
                                            const statusConfig = getStatusBadge(trip.status);
                                            return (
                                                <tr key={trip.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                                                <Navigation className="w-4 h-4 text-white" />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-medium text-slate-900 dark:text-white">{trip.tripNumber}</div>
                                                                <div className="text-xs text-slate-500 dark:text-slate-400">{trip.customer}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                                                            {statusConfig.icon}
                                                            {statusConfig.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <span className="text-slate-700 dark:text-slate-300 truncate max-w-[100px]">{trip.source}</span>
                                                            <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                                            <span className="text-slate-700 dark:text-slate-300 truncate max-w-[100px]">{trip.destination}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-sm text-slate-700 dark:text-slate-300">{trip.distance} km</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                                            {formatCurrency(trip.revenue)}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-sm text-slate-700 dark:text-slate-300">{trip.driver}</div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">{trip.vehicle}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <button
                                                                onClick={() => handleViewTrip(trip)}
                                                                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                                                                aria-label="View details"
                                                            >
                                                                <Eye className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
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
                    )
                ) : (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Navigation className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No trips found</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search or filters' : 'No trips available'}
                        </p>
                    </div>
                )}
            </div>

            {/* Trip Details Modal */}
            {showTripDetails && <TripDetailsModal />}
        </div>
    );
};

export default TripReport;