import React, { useState, useEffect, useRef } from 'react';
import {
    Fuel, Search, Filter, ChevronDown, Download, Plus,
    Eye, MoreVertical, Loader, X, AlertCircle,
    TrendingUp, TrendingDown, DollarSign, Calendar,
    Truck, User, MapPin, Clock, Receipt,
    BarChart3, Activity, Zap, Gauge, FileText,
    LayoutGrid, List, Printer, CircleDollarSign,
    Flame, Droplets, Car, Route
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { fuelAPI } from '../../../api/fuelAPI';
import { companyProfileAPI } from '../../../api/companyProfileAPI';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const FuelReport = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [vehicleFilter, setVehicleFilter] = useState('all');
    const [driverFilter, setDriverFilter] = useState('all');
    const [fuelTypeFilter, setFuelTypeFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedFuel, setSelectedFuel] = useState(null);
    const [fuelEntries, setFuelEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFuelDetails, setShowFuelDetails] = useState(false);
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

    // Helper function to format currency
    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return '₹ 0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Helper function to format fuel type
    const formatFuelType = (type) => {
        if (!type) return 'N/A';
        return type.charAt(0).toUpperCase() + type.slice(1);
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

    // Fetch fuel data from API
    useEffect(() => {
        const fetchFuelData = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await fuelAPI.getAllFuel(orgId);

                if (response) {
                    let fuelData = [];

                    if (response.fuelEntries && Array.isArray(response.fuelEntries)) {
                        fuelData = response.fuelEntries;
                    } else if (response.paramObjectsMap?.fuel) {
                        fuelData = response.paramObjectsMap.fuel;
                    } else if (response.data?.paramObjectsMap?.fuel) {
                        fuelData = response.data.paramObjectsMap.fuel;
                    } else if (Array.isArray(response)) {
                        fuelData = response;
                    } else if (response.fuel && Array.isArray(response.fuel)) {
                        fuelData = response.fuel;
                    } else if (response.status === true && response.paramObjectsMap) {
                        const keys = Object.keys(response.paramObjectsMap);
                        for (const key of keys) {
                            if (Array.isArray(response.paramObjectsMap[key])) {
                                fuelData = response.paramObjectsMap[key];
                                break;
                            }
                        }
                    }

                    if (fuelData && fuelData.length > 0) {
                        const transformedFuelData = fuelData.map(entry => {
                            let efficiency = entry.efficiency;
                            if (!efficiency && entry.quantity > 0 && entry.odometerReading && entry.previousOdometer) {
                                efficiency = (entry.odometerReading - entry.previousOdometer) / entry.quantity;
                            }

                            const costPerLiter = entry.quantity > 0 ? entry.cost / entry.quantity : 0;
                            const distanceTravelled = entry.odometerReading && entry.previousOdometer ?
                                entry.odometerReading - entry.previousOdometer : 0;

                            return {
                                id: entry.id || Math.random().toString(36).substring(7),
                                vehicle: entry.vehicle?.vehicleNumber || entry.vehicleNumber || 'N/A',
                                vehicleModel: entry.vehicle?.model || entry.model || 'N/A',
                                vehicleDetails: entry.vehicle || null,
                                driver: entry.driver?.name || entry.driverName || 'N/A',
                                driverPhone: entry.driver?.phone || entry.driverPhone || 'N/A',
                                driverDetails: entry.driver || null,
                                date: entry.date || '',
                                time: entry.time || '',
                                quantity: entry.quantity || 0,
                                cost: entry.cost || 0,
                                costPerLiter: costPerLiter,
                                efficiency: efficiency || 0,
                                odometerPrev: entry.previousOdometer || 0,
                                odometerCurrent: entry.odometerReading || 0,
                                distanceTravelled: distanceTravelled,
                                fuelType: formatFuelType(entry.fuelType),
                                station: entry.station || 'N/A',
                                receiptNo: entry.receiptNumber || entry.receiptNo || 'N/A',
                                notes: entry.notes || '',
                                branchName: entry.branchName || 'N/A',
                                createdOn: entry.commonDate?.createdon || entry.createdOn || ''
                            };
                        });

                        setFuelEntries(transformedFuelData);
                        setError(null);
                    } else {
                        setFuelEntries([]);
                        setError('No fuel entries found');
                    }
                } else {
                    setError('Failed to fetch fuel data');
                    setFuelEntries([]);
                }
            } catch (err) {
                console.error('Error fetching fuel data:', err);
                setError('Error loading fuel data. Please try again.');
                setFuelEntries([]);
            } finally {
                setLoading(false);
            }
        };

        if (orgId) {
            fetchFuelData();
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

    const getFilteredFuelData = () => {
        return fuelEntries.filter(entry => {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch = entry.vehicle?.toLowerCase().includes(searchLower) ||
                entry.driver?.toLowerCase().includes(searchLower) ||
                entry.station?.toLowerCase().includes(searchLower) ||
                entry.receiptNo?.toLowerCase().includes(searchLower);

            const matchesVehicle = vehicleFilter === 'all' || entry.vehicle === vehicleFilter;
            const matchesDriver = driverFilter === 'all' || entry.driver === driverFilter;
            const matchesFuelType = fuelTypeFilter === 'all' || entry.fuelType?.toLowerCase() === fuelTypeFilter.toLowerCase();

            let matchesDate = true;
            if (dateRange.start && dateRange.end) {
                const entryDate = new Date(entry.date);
                const start = new Date(dateRange.start);
                const end = new Date(dateRange.end);
                matchesDate = entryDate >= start && entryDate <= end;
            }

            return matchesSearch && matchesVehicle && matchesDriver && matchesFuelType && matchesDate;
        });
    };

    const filteredFuelData = getFilteredFuelData();

    // Calculate summary statistics
    const calculateSummary = () => {
        const totalQuantity = filteredFuelData.reduce((sum, entry) => sum + (entry.quantity || 0), 0);
        const totalCost = filteredFuelData.reduce((sum, entry) => sum + (entry.cost || 0), 0);
        const totalDistance = filteredFuelData.reduce((sum, entry) => sum + (entry.distanceTravelled || 0), 0);
        const avgEfficiency = totalQuantity > 0 ? totalDistance / totalQuantity : 0;
        const avgCostPerLiter = totalQuantity > 0 ? totalCost / totalQuantity : 0;

        const allAvgCost = fuelEntries.length > 0 ?
            fuelEntries.reduce((sum, e) => sum + (e.quantity > 0 ? e.cost / e.quantity : 0), 0) / fuelEntries.length : 0;
        const economy = allAvgCost > 0 ? ((avgCostPerLiter - allAvgCost) / allAvgCost * 100) : 0;

        return {
            totalQuantity,
            totalCost,
            totalDistance,
            avgEfficiency,
            avgCostPerLiter,
            economy
        };
    };

    const summary = calculateSummary();

    // Handle Export with Excel formatting
    const handleExport = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Fuel Report");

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
            worksheet.mergeCells("B1:I2");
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
            worksheet.mergeCells("A6:I6");
            const reportCell = worksheet.getCell("A6");
            reportCell.value = "FUEL MANAGEMENT REPORT";
            reportCell.font = {
                size: 16,
                bold: true,
                color: { argb: "FFFFFF" }
            };
            reportCell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "0D9488" }
            };
            reportCell.alignment = {
                horizontal: "center",
                vertical: "middle"
            };

            // Headers
            const headers = [
                "S.No",
                "Vehicle",
                "Driver",
                "Date",
                "Time",
                "Fuel Type",
                "Quantity (L)",
                "Cost (₹)",
                "Cost/L (₹)",
                "Efficiency (km/l)",
                "Distance (km)",
                "Station",
                "Receipt No",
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
            if (filteredFuelData.length === 0) {
                const emptyRow = worksheet.addRow(['No fuel records found', '', '', '', '', '', '', '', '', '', '', '', '', '']);
                emptyRow.getCell(1).alignment = { horizontal: 'center' };
                worksheet.mergeCells(`A${worksheet.rowCount}:N${worksheet.rowCount}`);
            } else {
                filteredFuelData.forEach((item, index) => {
                    const row = worksheet.addRow([
                        index + 1,
                        item.vehicle || 'N/A',
                        item.driver || 'N/A',
                        formatDate(item.date),
                        formatTime(item.time),
                        item.fuelType || 'N/A',
                        item.quantity || 0,
                        item.cost || 0,
                        item.costPerLiter ? item.costPerLiter.toFixed(2) : 0,
                        item.efficiency ? item.efficiency.toFixed(2) : 0,
                        item.distanceTravelled || 0,
                        item.station || 'N/A',
                        item.receiptNo || 'N/A',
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
                            horizontal: col >= 7 && col <= 11 ? "right" : "left",
                        };
                    });
                });

                // Summary Row
                const totalQuantity = filteredFuelData.reduce((sum, item) => sum + (item.quantity || 0), 0);
                const totalCost = filteredFuelData.reduce((sum, item) => sum + (item.cost || 0), 0);
                const totalDistance = filteredFuelData.reduce((sum, item) => sum + (item.distanceTravelled || 0), 0);
                const avgEfficiency = totalQuantity > 0 ? totalDistance / totalQuantity : 0;
                const avgCostPerLiter = totalQuantity > 0 ? totalCost / totalQuantity : 0;

                const summaryRow = worksheet.addRow([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "TOTAL/AVG",
                    totalQuantity.toFixed(1),
                    totalCost,
                    avgCostPerLiter.toFixed(2),
                    avgEfficiency.toFixed(2),
                    totalDistance.toFixed(0),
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
                { width: 18 },
                { width: 14 },
                { width: 12 },
                { width: 14 },
                { width: 14 },
                { width: 16 },
                { width: 14 },
                { width: 16 },
                { width: 14 },
                { width: 20 },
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
            saveAs(blob, `Fuel_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report. Please try again.');
        }
    };

    // Handle View Fuel Details
    const handleViewFuel = (entry) => {
        setSelectedFuel(entry);
        setShowFuelDetails(true);
        setDropdownOpen(null);
    };

    // Fuel Card View Component
    const FuelCard = ({ entry }) => {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 dark:from-emerald-900/40 dark:to-green-800/40 flex items-center justify-center flex-shrink-0">
                                <Fuel className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{entry.vehicle}</h3>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{entry.vehicleModel}</span>
                                    <span className="w-0.5 h-0.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                    <span>{entry.fuelType}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                {entry.receiptNo}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-xs">
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <User className="w-3.5 h-3.5" />
                                <span>{entry.driver}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <MapPin className="w-3.5 h-3.5" />
                                <span>{entry.station}</span>
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{formatDate(entry.date)}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{formatTime(entry.time)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Quantity</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{entry.quantity.toFixed(1)} L</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Cost</p>
                            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(entry.cost)}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">Efficiency</p>
                            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{entry.efficiency.toFixed(2)} km/l</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Cost/L:</span>
                            <span className="text-slate-700 dark:text-slate-300">₹{entry.costPerLiter.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handleViewFuel(entry)}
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
                                Vehicle
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Driver
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Date & Time
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Quantity
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Cost
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Efficiency
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredFuelData.map((entry) => (
                            <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                <td className="px-4 py-3">
                                    <div>
                                        <div className="text-sm font-medium text-slate-900 dark:text-white">{entry.vehicle}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{entry.vehicleModel} • {entry.fuelType}</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div>
                                        <div className="text-sm text-slate-700 dark:text-slate-300">{entry.driver}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{entry.station}</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div>
                                        <div className="text-sm text-slate-700 dark:text-slate-300">{formatDate(entry.date)}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{formatTime(entry.time)}</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div>
                                        <div className="text-sm font-medium text-slate-900 dark:text-white">{entry.quantity.toFixed(1)} L</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">@ ₹{entry.costPerLiter.toFixed(2)}/L</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div>
                                        <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(entry.cost)}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{entry.distanceTravelled.toFixed(0)} km</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div>
                                        <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{entry.efficiency.toFixed(2)} km/l</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{entry.distanceTravelled.toFixed(0)} km / {entry.quantity.toFixed(1)} L</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-1">
                                        <button
                                            onClick={() => handleViewFuel(entry)}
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
                        ))}
                    </tbody>
                    <tfoot className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                        <tr>
                            <td colSpan="3" className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                                Showing {filteredFuelData.length} entries
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">
                                {filteredFuelData.reduce((sum, e) => sum + e.quantity, 0).toFixed(1)} L
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(filteredFuelData.reduce((sum, e) => sum + e.cost, 0))}
                            </td>
                            <td colSpan="2" className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                                Avg: {(filteredFuelData.reduce((sum, e) => sum + e.distanceTravelled, 0) /
                                    filteredFuelData.reduce((sum, e) => sum + e.quantity, 0) || 0).toFixed(2)} km/l
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );

    // Fuel Details Modal
    const FuelDetailsModal = () => {
        if (!selectedFuel) return null;

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                    <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                                <Fuel className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Fuel Entry Details</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedFuel.receiptNo}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowFuelDetails(false)}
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
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Quantity</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedFuel.quantity.toFixed(1)} L</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Cost</p>
                                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedFuel.cost)}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Cost/L</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">₹{selectedFuel.costPerLiter.toFixed(2)}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Efficiency</p>
                                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{selectedFuel.efficiency.toFixed(2)} km/l</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-indigo-500" />
                                    Vehicle & Driver
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Vehicle</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.vehicle}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Model</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.vehicleModel}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Driver</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.driver}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Phone</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.driverPhone}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-indigo-500" />
                                    Fuel Details
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Date</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatDate(selectedFuel.date)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Time</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{formatTime(selectedFuel.time)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Fuel Type</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.fuelType}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Station</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.station}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Receipt</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.receiptNo}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Branch</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.branchName}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                    <Gauge className="w-4 h-4 text-indigo-500" />
                                    Odometer Readings
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Previous</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.odometerPrev.toFixed(0)} km</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Current</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.odometerCurrent.toFixed(0)} km</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">Distance Travelled</span>
                                        <span className="text-sm text-slate-900 dark:text-white">{selectedFuel.distanceTravelled.toFixed(0)} km</span>
                                    </div>
                                </div>
                            </div>

                            {selectedFuel.notes && selectedFuel.notes !== 'NA' && (
                                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-indigo-500" />
                                        Notes
                                    </h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{selectedFuel.notes}</p>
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
                    <p className="text-slate-600 dark:text-slate-400">Loading fuel data...</p>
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
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Error loading fuel data</h3>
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
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fuel Report</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={filteredFuelData.length === 0}
                        >
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Fuel Used</span>
                            <Droplets className="w-4 h-4 text-indigo-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{summary.totalQuantity.toFixed(1)} L</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Cost</span>
                            <CircleDollarSign className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(summary.totalCost)}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Efficiency</span>
                            <Gauge className="w-4 h-4 text-purple-500" />
                        </div>
                        <p className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">{summary.avgEfficiency.toFixed(2)} km/l</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Total Distance</span>
                            <Route className="w-4 h-4 text-orange-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{summary.totalDistance.toFixed(0)} km</p>
                    </div>
                </div>

                {/* Tabs & View Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                    <div className="flex flex-wrap gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm">
                            <Fuel className="w-4 h-4" />
                            All Entries
                            <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-indigo-200 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-200">
                                {filteredFuelData.length}
                            </span>
                        </button>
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

                {/* Search & Filters */}
                <div className="flex flex-col gap-3 mb-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                            <input
                                type="text"
                                placeholder="Search by vehicle, driver, station, receipt..."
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

                {/* Fuel Entries Display */}
                {filteredFuelData.length > 0 ? (
                    viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredFuelData.map((entry) => (
                                <FuelCard key={entry.id} entry={entry} />
                            ))}
                        </div>
                    ) : (
                        <TableView />
                    )
                ) : (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Fuel className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No fuel entries found</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {searchTerm || vehicleFilter !== 'all' || driverFilter !== 'all' || fuelTypeFilter !== 'all' || dateRange.start ?
                                'Try adjusting your search or filters' : 'No fuel entries available'}
                        </p>
                    </div>
                )}
            </div>

            {/* Fuel Details Modal */}
            {showFuelDetails && <FuelDetailsModal />}
        </div>
    );
};

export default FuelReport;