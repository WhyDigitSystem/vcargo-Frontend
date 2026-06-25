import {
  Edit,
  Eye,
  Mail,
  Printer,
  ChevronRight,
  FileText,
  IndianRupee,
  Calendar,
  User,
  Car,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Navigation
} from "lucide-react";
import { useEffect, useState } from "react";
import AddressDisplay from "../../QuortsView/AddressDisplay";

export const InvoiceList = ({
  invoices,
  onEdit,
  onPreview,
  onSend,
  selectedInvoices,
  onSelectInvoice
}) => {
  const [expandedId, setExpandedId] = useState(null);
  const ITEMS_PER_PAGE = 5;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [invoices]);

  const handleSelectAll = () => {
    const pageIds = paginatedInvoices.map(i => i.id);
    const allSelected = pageIds.every(id => selectedInvoices.includes(id));
    if (allSelected) {
      onSelectInvoice(selectedInvoices.filter(id => !pageIds.includes(id)));
    } else {
      onSelectInvoice([...new Set([...selectedInvoices, ...pageIds])]);
    }
  };

  const handleSelectInvoice = (id) => {
    if (selectedInvoices.includes(id)) {
      onSelectInvoice(selectedInvoices.filter(iId => iId !== id));
    } else {
      onSelectInvoice([...selectedInvoices, id]);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300';
      case 'pending': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300';
      case 'overdue': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
      case 'draft': return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-2.5 w-2.5" />;
      case 'pending': return <Clock className="h-2.5 w-2.5" />;
      case 'overdue': return <AlertCircle className="h-2.5 w-2.5" />;
      default: return <FileText className="h-2.5 w-2.5" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const isOverdue = (invoice) => {
    if (invoice.status === 'pending') {
      const dueDate = new Date(invoice.dueDate);
      const today = new Date();
      return dueDate < today;
    }
    return false;
  };

  const getDaysUntilDue = (invoice) => {
    if (invoice.status === 'paid' || invoice.status === 'cancelled') return null;
    const dueDate = new Date(invoice.dueDate);
    const today = new Date();
    const diffTime = dueDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const parseTripDetails = (tripDetails) => {
    if (!tripDetails) return { source: '', destination: '' };
    if (tripDetails.includes(' to ')) {
      const [source, destination] = tripDetails.split(' to ');
      return { source: source.trim(), destination: destination.trim() };
    }
    if (tripDetails.includes(' → ')) {
      const [source, destination] = tripDetails.split(' → ');
      return { source: source.trim(), destination: destination.trim() };
    }
    return { source: tripDetails, destination: '' };
  };

  const totalPages = Math.ceil(invoices.length / ITEMS_PER_PAGE);
  const paginatedInvoices = invoices.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Table Header */}
      <div className="px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 flex-shrink-0">
              <input
                type="checkbox"
                checked={paginatedInvoices.length > 0 && paginatedInvoices.every(i => selectedInvoices.includes(i.id))}
                onChange={handleSelectAll}
                className="h-3.5 w-3.5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
              />
            </div>
            <div className="w-14 xl:w-16 flex-shrink-0">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">Invoice</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 flex-shrink-0 mr-12">
            <div className="w-20 text-right hidden md:block">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Amount</span>
            </div>
            <div className="w-24 text-right hidden lg:block">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Due Date</span>
            </div>
            <div className="w-24 text-right hidden xl:block">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Balance</span>
            </div>
            <div className="w-24 text-right hidden xl:block">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Actions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {invoices.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="mx-auto w-10 h-10 text-gray-400 dark:text-gray-500 mb-3">
              <FileText className="w-full h-full" />
            </div>
            <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">No invoices found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Create your first invoice or adjust your filters</p>
          </div>
        ) : (
          paginatedInvoices.map((invoice) => {
            const daysUntilDue = getDaysUntilDue(invoice);
            const overdue = isOverdue(invoice);
            const { source, destination } = parseTripDetails(invoice.tripDetails || invoice.trip);

            return (
              <div
                key={invoice.id}
                className={`px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors ${selectedInvoices.includes(invoice.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  } ${overdue ? 'border-l-3 border-l-red-500' : ''}`}
              >
                <div className="flex items-center justify-between">
                  {/* Left Side */}
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="w-10 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={selectedInvoices.includes(invoice.id)}
                        onChange={() => handleSelectInvoice(invoice.id)}
                        className="h-3.5 w-3.5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`p-2 rounded-lg ${invoice.status === 'paid' ? 'bg-emerald-100 dark:bg-emerald-900/20' :
                        invoice.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/20' :
                          invoice.status === 'overdue' ? 'bg-red-100 dark:bg-red-900/20' :
                            'bg-gray-100 dark:bg-gray-900/20'
                        }`}>
                        <FileText className={`h-4 w-4 ${invoice.status === 'paid' ? 'text-emerald-600 dark:text-emerald-400' :
                          invoice.status === 'pending' ? 'text-amber-600 dark:text-amber-400' :
                            invoice.status === 'overdue' ? 'text-red-600 dark:text-red-400' :
                              'text-gray-600 dark:text-gray-400'
                          }`} />
                      </div>

                      <div className="min-w-0 flex-1 max-w-[400px]">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                            INV-{invoice.id?.toString().padStart(6, "0")}
                          </h4>
                          <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                            {getStatusIcon(invoice.status)}
                            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </span>
                          {overdue && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300">
                              Overdue
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1.5 truncate">
                          {invoice.customer || invoice.customerName}
                        </p>

                        <div className="flex flex-wrap items-start gap-2 mb-2">
                          {source && (
                            <div className="min-w-0 max-w-[200px]">
                              <AddressDisplay label="From" address={source} className="text-xs" />
                            </div>
                          )}
                          {destination && (
                            <div className="min-w-0 max-w-[200px]">
                              <AddressDisplay label="To" address={destination} className="text-xs" />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                          {invoice.vehicleNumber && (
                            <>
                              <span className="flex items-center gap-0.5 whitespace-nowrap">
                                <Car className="h-2.5 w-2.5" />
                                {invoice.vehicleNumber}
                              </span>
                              <span>•</span>
                            </>
                          )}
                          <span className="flex items-center gap-0.5 whitespace-nowrap">
                            <Calendar className="h-2.5 w-2.5" />
                            {formatDate(invoice.issueDate)}
                          </span>
                          {invoice.tripId && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 whitespace-nowrap">
                                <Navigation className="h-2.5 w-2.5" />
                                Trip {invoice.tripId}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side */}
                  <div className="flex items-center justify-end gap-3 flex-shrink-0">
                    <div className="w-20 text-right hidden md:block">
                      <div className="flex items-center justify-end gap-0.5 text-sm font-bold text-gray-900 dark:text-white">
                        <IndianRupee className="h-3 w-3" />
                        {invoice.totalAmount?.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">Total</div>
                    </div>

                    <div className="w-24 text-right hidden lg:block">
                      <div className={`text-xs font-medium ${overdue ? "text-red-600 dark:text-red-400" :
                        daysUntilDue <= 3 ? "text-amber-600 dark:text-amber-400" :
                          "text-gray-900 dark:text-white"
                        }`}>
                        {formatDate(invoice.dueDate)}
                      </div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">
                        {overdue ? "Overdue" : `${daysUntilDue}d left`}
                      </div>
                    </div>

                    <div className="w-24 text-right hidden xl:block">
                      <div className={`text-xs font-medium ${invoice.balanceDue > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
                        }`}>
                        ₹{invoice.balanceDue?.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">Balance</div>
                    </div>

                    <div className="w-24 flex items-center justify-end gap-0.5">
                      <button onClick={() => onPreview(invoice)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => onEdit(invoice)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 hidden xl:inline-flex dark:text-gray-400">
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setExpandedId(expandedId === invoice.id ? null : invoice.id)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400"
                      >
                        <ChevronRight className={`h-3.5 w-3.5 transition-transform ${expandedId === invoice.id ? "rotate-90" : ""}`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedId === invoice.id && (
                  <div className="mt-2.5 pt-2.5 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Customer Details */}
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Customer Details</h5>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Customer:</span>
                            <div className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-gray-400" />
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {invoice.customer || invoice.customerName}
                              </span>
                            </div>
                          </div>
                          {invoice.customerPhone && (
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Phone:</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {invoice.customerPhone}
                              </span>
                            </div>
                          )}
                          {invoice.customerEmail && (
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Email:</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {invoice.customerEmail}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Trip Details */}
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Trip Details</h5>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Trip ID:</span>
                            <span className="text-xs font-medium text-gray-900 dark:text-white">
                              {invoice.tripId || 'N/A'}
                            </span>
                          </div>
                          {invoice.vehicleNumber && (
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Vehicle:</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {invoice.vehicleNumber}
                              </span>
                            </div>
                          )}
                          {source && (
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs text-gray-600 dark:text-gray-400">From:</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">{source}</span>
                            </div>
                          )}
                          {destination && (
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs text-gray-600 dark:text-gray-400">To:</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">{destination}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Payment Summary */}
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Payment Summary</h5>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Subtotal:</span>
                            <span className="text-xs font-medium text-gray-900 dark:text-white">
                              ₹{invoice.subtotal?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Tax ({invoice.taxRate || 0}%):</span>
                            <span className="text-xs font-medium text-gray-900 dark:text-white">
                              ₹{invoice.taxAmount?.toLocaleString() || '0'}
                            </span>
                          </div>
                          <div className="pt-2 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <span className="text-xs font-medium text-gray-900 dark:text-white">Total:</span>
                            <span className="text-base font-bold text-gray-900 dark:text-white">
                              ₹{invoice.totalAmount?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-gray-900 dark:text-white">Amount Paid:</span>
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              ₹{invoice.amountPaid?.toLocaleString() || '0'}
                            </span>
                          </div>
                          <div className="pt-2 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <span className="text-xs font-medium text-gray-900 dark:text-white">Balance Due:</span>
                            <span className={`text-sm font-bold ${invoice.balanceDue > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                              }`}>
                              ₹{invoice.balanceDue?.toLocaleString() || '0'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => onPreview(invoice)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <Eye className="h-3 w-3" />
                        Preview
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 text-xs border rounded-lg disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, currentPage - 2), Math.min(totalPages, currentPage + 1))
              .map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-2.5 py-1 text-xs rounded-lg border ${currentPage === page ? "bg-blue-600 text-white" : "hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                >
                  {page}
                </button>
              ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 text-xs border rounded-lg disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
};