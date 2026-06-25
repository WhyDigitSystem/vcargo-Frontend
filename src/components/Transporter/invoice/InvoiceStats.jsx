import {
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  IndianRupee,
} from "lucide-react";

export const InvoiceStats = ({ invoices }) => {
  const stats = {
    totalInvoices: invoices.length,
    paid: invoices.filter((i) => i.status === "paid").length,
    pending: invoices.filter((i) => i.status === "pending").length,
    overdue: invoices.filter((i) => {
      if (i.status === "pending") {
        const dueDate = new Date(i.dueDate);
        const today = new Date();
        return dueDate < today;
      }
      return false;
    }).length,
    draft: invoices.filter((i) => i.status === "draft").length,
    totalRevenue: invoices.reduce((sum, invoice) => sum + (invoice.totalAmount || 0), 0),
    pendingAmount: invoices.reduce((sum, invoice) => sum + (invoice.balanceDue || 0), 0),
  };

  const statCards = [
    { title: "Total Invoices", value: stats.totalInvoices, icon: FileText, color: "blue" },
    { title: "Paid", value: stats.paid, icon: CheckCircle, color: "emerald" },
    { title: "Pending", value: stats.pending, icon: Clock, color: "amber" },
    { title: "Overdue", value: stats.overdue, icon: AlertCircle, color: "red", urgent: stats.overdue > 0 },
    { title: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: IndianRupee, color: "purple" },
    { title: "Pending Amount", value: `₹${stats.pendingAmount.toLocaleString()}`, icon: DollarSign, color: "orange" },
  ];

  const colorConfig = {
    blue: { bg: "bg-blue-50 dark:bg-blue-900/20", iconBg: "bg-blue-500" },
    emerald: { bg: "bg-emerald-50 dark:bg-emerald-900/20", iconBg: "bg-emerald-500" },
    amber: { bg: "bg-amber-50 dark:bg-amber-900/20", iconBg: "bg-amber-500" },
    red: { bg: "bg-red-50 dark:bg-red-900/20", iconBg: "bg-red-500" },
    purple: { bg: "bg-purple-50 dark:bg-purple-900/20", iconBg: "bg-purple-500" },
    orange: { bg: "bg-orange-50 dark:bg-orange-900/20", iconBg: "bg-orange-500" },
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
      {statCards.map((stat, idx) => {
        const colors = colorConfig[stat.color];
        return (
          <div
            key={idx}
            className={`bg-white dark:bg-gray-800 rounded-lg border p-2.5 hover:shadow-sm transition-shadow ${stat.urgent
                ? "border-red-300 dark:border-red-700 ring-1 ring-red-200 dark:ring-red-800"
                : "border-gray-200 dark:border-gray-700"
              }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 rounded-lg ${colors.bg}`}>
                <div className={`p-1.5 rounded-md ${colors.iconBg}`}>
                  <stat.icon className="h-3.5 w-3.5 text-white" />
                </div>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-0.5">
              {stat.value}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {stat.title}
            </p>
            {stat.urgent && (
              <div className="mt-1.5">
                <div className="w-full h-1 bg-red-100 dark:bg-red-900/30 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full animate-pulse" style={{ width: "85%" }} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
