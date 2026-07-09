import { useState, useEffect } from "react";
import {
  Plus,
} from "lucide-react";
import { InvoiceStats } from "./InvoiceStats";
import { InvoiceFilters } from "./InvoiceFilters";
import { InvoiceList } from "./InvoiceList";
import { InvoiceForm } from "./InvoiceForm";
import { InvoicePreview } from "./InvoicePreview";
import { useSelector } from "react-redux";
import { invoiceAPI } from "../../../api/invoiceService";

export const InvoiceDashboard = () => {
  const [invoices, setInvoices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    customerId: "all",
    vehicleId: "all",
    dateRange: "all",
    fromDate: "",
    toDate: "",
  });
  const { user } = useSelector((state) => state.auth);
  const orgId = user.orgId;
  const createdBy = user.username || user.name || user.id;
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchInvoices();
  }, []);

  useEffect(() => {
    const loadInvoices = async () => {
      const { extractedCustomers, extractedVehicles } = await fetchInvoices();
      setCustomers(extractedCustomers);
      setVehicles(extractedVehicles);
    };

    loadInvoices();
  }, []);

  const fetchInvoices = async () => {
    const response = await invoiceAPI.getAllInvoice({
      count: 10,
      page: 1,
      orgId
    });

    const apiInvoices = response?.paramObjectsMap?.tripInvoice?.data || [];

    const customerSet = new Set();
    const vehicleSet = new Set();

    const listViewInvoices = apiInvoices.map(inv => {
      const customer = inv.customer ?? "";
      const vehicleNumber = inv.vehicleNumber ?? "";

      if (customer) customerSet.add(customer);
      if (vehicleNumber) vehicleSet.add(vehicleNumber);

      return {
        id: inv.id,
        customerId: inv.customerId ?? "",
        customerName: inv.customer ?? "",
        email: inv.email ?? "",
        phoneNo: inv.phoneNo ?? "",
        customerAddress: buildCustomerAddress(inv),
        vehicleId: inv.vehicleId ?? "",
        vehicleNumber,
        driverId: inv.driverId ?? "",
        driverName: inv.driverName ?? "",
        driverNumber: inv.driverNumber ?? "",
        tripId: inv.tripId ?? "",
        tripDetails: inv.tripDetails ?? "",
        issueDate: inv.issueDate ?? "",
        dueDate: inv.dueDate ?? "",
        status: inv.status ?? "draft",
        subtotal: Number(inv.subtotal) || 0,
        taxRate: Number(inv.taxRate) || 0,
        taxAmount: Number(inv.taxAmount) || 0,
        discount: Number(inv.discount) || 0,
        totalAmount: Number(inv.totalAmount) || 0,
        amountPaid: Number(inv.amountPaid) || 0,
        balanceDue: Number(inv.balanceDue) || 0,
        paymentMethod: inv.paymentMethod || "",
        paymentDate: inv.paymentDate || "",
        items: Array.isArray(inv.items) ? inv.items : [],
        notes: inv.notes || "",
      };
    });

    const extractedCustomers = Array.from(customerSet)
      .filter(Boolean)
      .map(customer => ({
        id: customer,
        name: customer
      }));

    const extractedVehicles = Array.from(vehicleSet)
      .filter(Boolean)
      .map(vehicle => ({
        id: vehicle,
        registrationNumber: vehicle
      }));

    setInvoices(listViewInvoices);
    return { extractedCustomers, extractedVehicles };
  };

  const buildCustomerAddress = (inv) => {
    return [
      inv.primaryAddress,
      inv.additionalAddress,
      inv.city,
      inv.state,
      inv.pincode && inv.pincode !== 0 ? inv.pincode : null
    ]
      .filter(Boolean)
      .join(", ");
  };

  const handleSaveInvoice = async (invoiceData) => {
    try {
      const payload = {
        orgId,
        createdBy,
        customer: invoiceData.customerId,
        vehicleId: invoiceData.vehicleId,
        driverId: invoiceData.driverId,
        tripId: invoiceData.tripId,
        tripDetails: invoiceData.tripDetails,
        issueDate: invoiceData.issueDate,
        dueDate: invoiceData.dueDate,
        paymentDate: invoiceData.paymentDate || "",
        status: invoiceData.status,
        paymentMethod: invoiceData.paymentMethod,
        subtotal: Number(invoiceData.subtotal),
        taxRate: Number(invoiceData.taxRate),
        taxAmount: Number(invoiceData.taxAmount),
        discount: Number(invoiceData.discount),
        totalAmount: Number(invoiceData.totalAmount),
        amountPaid: Number(invoiceData.amountPaid),
        balanceDue: Number(invoiceData.balanceDue),
        notes: invoiceData.notes || "",
        items: invoiceData.items.map(item => ({
          id: item.id,
          description: item.description,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
          unit: item.unit,
          amount: Number(item.amount)
        }))
      };

      if (editingInvoice?.id) {
        payload.id = editingInvoice.id;
      }

      console.log("FINAL INVOICE PAYLOAD 👉", payload);

      await invoiceAPI.createUpdateInvoice(payload);
      await fetchInvoices();
      setShowForm(false);
      setEditingInvoice(null);

    } catch (error) {
      console.error("Invoice Save Failed ❌", error);
      alert("Failed to save invoice. Please try again.");
    }
  };

  const handleDeleteInvoice = async (id) => {
    setInvoices(invoices.filter(i => i.id !== id));
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setShowForm(true);
  };

  const handlePreviewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowPreview(true);
  };

  const handleStatusChange = (id, status) => {
    setInvoices(invoices.map(invoice =>
      invoice.id === id ? {
        ...invoice,
        status,
        paymentDate: status === 'paid' ? new Date().toISOString().split('T')[0] : invoice.paymentDate
      } : invoice
    ));
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFilters((prev) => ({
      ...prev,
      dateRange: tab,
      fromDate: "",
      toDate: "",
    }));
  };

  const handleSendInvoice = async (id) => {
    console.log(`Sending invoice ${id} to customer`);
  };

  // Helper function to check if date is yesterday
  const isYesterday = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    return d.getTime() === yesterday.getTime();
  };

  // Helper function to check if date is today
  const isToday = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return d.getTime() === today.getTime();
  };

  // Helper function to check if date is within last 7 days
  const isWithinWeek = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    weekAgo.setHours(0, 0, 0, 0);

    return d >= weekAgo && d <= today;
  };

  // Helper function to check if date is within last 30 days
  const isWithinMonth = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    monthAgo.setHours(0, 0, 0, 0);

    return d >= monthAgo && d <= today;
  };

  // Helper function to check if date is within last 90 days
  const isWithinQuarter = (date) => {
    if (!date) return false;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const quarterAgo = new Date(today);
    quarterAgo.setMonth(quarterAgo.getMonth() - 3);
    quarterAgo.setHours(0, 0, 0, 0);

    return d >= quarterAgo && d <= today;
  };

  // Fixed filteredInvoices with proper date handling
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = !filters.search ||
      invoice.id?.toString().toLowerCase().includes(filters.search.toLowerCase()) ||
      invoice.customerName?.toLowerCase().includes(filters.search.toLowerCase()) ||
      invoice.tripDetails?.toLowerCase().includes(filters.search.toLowerCase()) ||
      invoice.vehicleNumber?.toLowerCase().includes(filters.search.toLowerCase());

    const matchesStatus = filters.status === "all" || invoice.status === filters.status;
    const matchesCustomer = filters.customerId === "all" || invoice.customerId === filters.customerId;
    const matchesVehicle = filters.vehicleId === "all" || invoice.vehicleId === filters.vehicleId;

    // Date filtering logic
    let matchesDate = true;

    if (filters.dateRange !== "all") {
      const invoiceDate = invoice.issueDate;

      // If no date exists and date filter is active, exclude the record
      if (!invoiceDate) {
        return false;
      }

      switch (filters.dateRange) {
        case "yesterday":
          matchesDate = isYesterday(invoiceDate);
          break;
        case "today":
          matchesDate = isToday(invoiceDate);
          break;
        case "week":
          matchesDate = isWithinWeek(invoiceDate);
          break;
        case "month":
          matchesDate = isWithinMonth(invoiceDate);
          break;
        case "quarter":
          matchesDate = isWithinQuarter(invoiceDate);
          break;
        default:
          matchesDate = true;
      }
    }

    // Apply custom date range if provided
    if (matchesDate && (filters.fromDate || filters.toDate)) {
      const invoiceDate = new Date(invoice.issueDate);
      invoiceDate.setHours(0, 0, 0, 0);

      if (filters.fromDate) {
        const from = new Date(filters.fromDate);
        from.setHours(0, 0, 0, 0);
        if (invoiceDate < from) {
          matchesDate = false;
        }
      }

      if (filters.toDate) {
        const to = new Date(filters.toDate);
        to.setHours(23, 59, 59, 999);
        if (invoiceDate > to) {
          matchesDate = false;
        }
      }
    }

    return matchesSearch && matchesStatus && matchesCustomer && matchesVehicle && matchesDate;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-3">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Invoice Management</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl shadow-sm dark:border-gray-600">
            <button
              onClick={() => handleTabChange('yesterday')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'yesterday'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              Yesterday
            </button>
            <button
              onClick={() => handleTabChange('today')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'today'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              Today
            </button>
            <button
              onClick={() => handleTabChange('week')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'week'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              This Week
            </button>
            <button
              onClick={() => handleTabChange('month')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${activeTab === 'month'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-600/50'
                }`}
            >
              This Month
            </button>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity text-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <InvoiceStats invoices={invoices} />

      {/* Filters */}
      <InvoiceFilters
        filters={filters}
        setFilters={setFilters}
        customers={customers}
        vehicles={vehicles}
        selectedInvoices={selectedInvoices}
        onBulkAction={(action) => {
          if (action === "export") {
            console.log("Exporting:", selectedInvoices);
          } else if (action === "send") {
            selectedInvoices.forEach(id => handleSendInvoice(id));
          }
        }}
      />

      {/* Invoice List */}
      <InvoiceList
        invoices={filteredInvoices}
        onEdit={handleEditInvoice}
        onDelete={handleDeleteInvoice}
        onPreview={handlePreviewInvoice}
        onStatusChange={handleStatusChange}
        onSend={handleSendInvoice}
        selectedInvoices={selectedInvoices}
        onSelectInvoice={setSelectedInvoices}
      />

      {/* Invoice Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen p-3">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => {
              setShowForm(false);
              setEditingInvoice(null);
            }} />
            <InvoiceForm
              invoice={editingInvoice}
              customers={customers}
              vehicles={vehicles}
              onSave={handleSaveInvoice}
              onCancel={() => {
                setShowForm(false);
                setEditingInvoice(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Invoice Preview Modal */}
      {showPreview && selectedInvoice && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen p-3">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowPreview(false)} />
            <InvoicePreview
              invoice={selectedInvoice}
              onClose={() => setShowPreview(false)}
              onPrint={() => window.print()}
            />
          </div>
        </div>
      )}
    </div>
  );
};