
import React, { useState } from "react";
import { FaFilePdf } from "react-icons/fa";
import { BASE_URL } from "../../services/api";
import SortDropdown from "../common/SortDropdown";
import {
  sortRecords,
  getAvailableSortFields,
} from "../../utils/sortUtils";

const badge = {
  Paid: "bg-green-100 text-green-700",
  Partial: "bg-yellow-100 text-yellow-700",
  Unpaid: "bg-red-100 text-red-700",
};

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function RecentTransactions({
  sales = [],
  loading = false,
}) {
  const [sortBy, setSortBy] = useState("newest");

  const sortingConfig = {
    nameKeys: ["customer"],
    dateKeys: ["created_at", "date"],
    amountKeys: ["amount"],
    idKeys: ["invoice_no"],
  };

  const availableSort = getAvailableSortFields(
    sales,
    sortingConfig
  );

  const sortedSales = sortRecords(
    sales,
    sortBy,
    sortingConfig
  );

  const visibleSales = sortedSales.slice(0, 10);

  return (
    <div className="w-full min-w-0 max-w-full bg-white rounded-2xl border border-gray-200 overflow-hidden">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 p-4 sm:p-5 lg:p-6 border-b">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
            Recent Transactions
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            Showing {visibleSales.length} of {sales.length} transactions
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <SortDropdown
            value={sortBy}
            onChange={setSortBy}
            allowDate={availableSort.allowDate}
            allowAmount={availableSort.allowAmount}
          />

          <button
            type="button"
            onClick={() =>
              window.open(
                `${BASE_URL}/accounts/reports/sales/pdf/`,
                "_blank"
              )
            }
            className="flex items-center justify-center bg-red-100 text-red-500 px-4 py-2.5 rounded-lg font-medium hover:bg-red-200"
          >
            <FaFilePdf className="mr-2" />
            PDF
          </button>
        </div>
      </div>

      {/* Responsive Table */}
      <table className="block w-full text-sm lg:table lg:table-auto">
        <thead className="hidden lg:table-header-group bg-gray-50 text-gray-500">
          <tr>
            <th className="p-4 text-left font-semibold">
              Invoice No
            </th>
            <th className="p-4 text-left font-semibold">
              Customer
            </th>
            <th className="p-4 text-left font-semibold">
              Date
            </th>
            <th className="p-4 text-left font-semibold">
              Amount
            </th>
            <th className="p-4 text-left font-semibold">
              Status
            </th>
          </tr>
        </thead>

        <tbody className="block lg:table-row-group">
          {loading ? (
            <tr className="block lg:table-row">
              <td
                colSpan={5}
                className="block lg:table-cell text-center py-8 px-4 text-gray-500"
              >
                Loading transactions...
              </td>
            </tr>
          ) : visibleSales.length === 0 ? (
            <tr className="block lg:table-row">
              <td
                colSpan={5}
                className="block lg:table-cell text-center py-8 px-4 text-gray-500"
              >
                No transactions found.
              </td>
            </tr>
          ) : (
            visibleSales.map((item, index) => (
              <tr
                key={item.invoice_no ?? index}
                className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 sm:p-5 mx-3 my-3 border border-gray-200 rounded-xl bg-white shadow-sm hover:bg-gray-50 lg:table-row lg:m-0 lg:p-0 lg:border-0 lg:border-t lg:rounded-none lg:shadow-none"
              >
                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:p-4 font-bold text-[#4B5EAA]">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Invoice No
                  </span>
                  {item.invoice_no}
                </td>

                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:p-4 font-medium text-gray-800 break-words">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Customer
                  </span>
                  {item.customer}
                </td>

                <td className="min-w-0 lg:table-cell lg:p-4 text-gray-600">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Date
                  </span>
                  {item.date}
                </td>

                <td className="min-w-0 lg:table-cell lg:p-4 font-bold text-gray-900">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Amount
                  </span>
                  ₹{formatAmount(item.amount)}
                </td>

                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:p-4">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Status
                  </span>

                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                      badge[item.status] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default RecentTransactions;
