import React, { useEffect, useState } from "react";
import { Eye, Download, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dayjs from "dayjs";

import { commentAPI } from "../../../../api/commentAPI";

const TicketReport = () => {
  const orgId = 1000000003;

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const getTicketReport = async () => {
    try {
      setLoading(true);

      const response = await commentAPI.getTicketReport(orgId);
      const data = response?.data || response;

      setReports(data?.paramObjectsMap?.ticketVO || []);
    } catch (error) {
      console.error(error);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTicketReport();
  }, []);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Ticket Report", 14, 15);

    autoTable(doc, {
      startY: 25,
      head: [["ID", "Subject", "Description", "User", "Status", "Created On"]],
      body: reports.map((item) => [
        item.id,
        item.subject,
        item.description,
        item.userName,
        item.status,
        item.commonDate?.createdon || "-",
      ]),
      theme: "grid",
      headStyles: {
        fillColor: [147, 51, 234],
      },
    });

    doc.save("Ticket_Report.pdf");
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* HEADER (fixed height) */}
      <div className="shrink-0 rounded-2xl shadow-md m-4 p-4 text-white bg-gradient-to-r from-[#9333ea] to-[#3b82f6]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Ticket Reports</h2>
            <p className="text-white/80 text-xs mt-1">
              Analyze and view ticket performance reports
            </p>
          </div>

          <button
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 bg-white text-[#9333ea] px-4 py-2 rounded-lg text-sm font-medium shadow hover:scale-105 transition"
          >
            <Download size={16} />
            Export PDF
          </button>
        </div>
      </div>

      {/* TABLE AREA (THIS FIXES SCROLL ISSUE) */}
      <div className="flex-1 overflow-hidden px-4 pb-4">
        <div className="h-full rounded-2xl shadow-lg border bg-white dark:bg-gray-800 dark:border-gray-700 flex flex-col">
          {/* TABLE SCROLL WRAPPER */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 z-10">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Subject</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Created On</th>
                  <th className="px-4 py-3 text-center">View</th>
                </tr>
              </thead>

              <tbody className="text-gray-700 dark:text-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10">
                      <Loader2 className="animate-spin mx-auto text-purple-500" />
                    </td>
                  </tr>
                ) : reports.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-gray-500">
                      No Records Found
                    </td>
                  </tr>
                ) : (
                  reports.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <td className="px-4 py-3">{row.id}</td>
                      <td className="px-4 py-3 font-medium">{row.subject}</td>
                      <td className="px-4 py-3 max-w-xs truncate">
                        {row.description}
                      </td>
                      <td className="px-4 py-3">{row.userName}</td>
                      <td className="px-4 py-3">{row.status}</td>

                      <td className="px-4 py-3">
                        {row.commonDate?.createdon
                          ? dayjs(
                              row.commonDate.createdon,
                              "DD-MM-YYYY hh:mm:ss A",
                            ).format("DD MMM YYYY")
                          : "-"}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          className="p-2 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-600"
                          onClick={() => {
                            if (row.screenShot) {
                              setPreviewImage(
                                row.screenShot.startsWith("data:")
                                  ? row.screenShot
                                  : `data:image/png;base64,${row.screenShot}`,
                              );
                            }
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* IMAGE MODAL */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full">
            <div className="border-b px-5 py-3">
              <h3 className="font-semibold">Screenshot Preview</h3>
            </div>

            <div className="p-5 flex justify-center">
              <img
                src={previewImage}
                alt="Screenshot"
                className="max-w-full max-h-[70vh] object-contain rounded-lg border"
              />
            </div>

            <div className="border-t px-5 py-3 flex justify-end">
              <button
                onClick={() => setPreviewImage(null)}
                className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketReport;
