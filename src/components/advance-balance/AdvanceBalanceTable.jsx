
import React, { useState } from "react";
import { FiDownload } from "react-icons/fi";
import { exportTableToPDF } from "../../utils/pdfGenerator";
import Pagination from "../common/Pagination";
import SortDropdown from "../common/SortDropdown";
import {
  sortRecords,
  getAvailableSortFields,
} from "../../utils/sortUtils";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const UtilisationBar = ({ percent = 0 }) => {
  const value = Math.min(
    100,
    Math.max(0, Number(percent) || 0)
  );

  const color =
    value >= 90
      ? "bg-red-500"
      : value >= 70
        ? "bg-orange-500"
        : "bg-green-500";

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="flex-1 min-w-0 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs font-bold text-gray-500 shrink-0">
        {percent}%
      </span>
    </div>
  );
};

export default function AdvanceBalanceTable({
  balances = [],
  loading,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("high");
  const itemsPerPage = 10;

  const sortingConfig = {
    nameKeys: ["customer_name"],
    dateKeys: ["last_tx"],
    amountKeys: ["balance"],
    idKeys: ["customer_id"],
  };

  const availableSort = getAvailableSortFields(
    balances,
    sortingConfig
  );

  const sortedBalances = sortRecords(
    balances,
    sortBy,
    sortingConfig
  );

  const totalPages = Math.ceil(
    sortedBalances.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentBalances = sortedBalances.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleDownloadPDF = () => {
    const headers = [
      "CUSTOMER",
      "ADVANCE RECEIVED",
      "CONSUMED",
      "BALANCE",
      "UTILISATION %",
      "LAST TRANSACTION",
    ];

    const data = sortedBalances.map((row) => [
      row.customer_name,
      `Rs. ${money(row.received)}`,
      `Rs. ${money(row.consumed)}`,
      `Rs. ${money(row.balance)}`,
      `${row.percent}%`,
      row.last_tx || "—",
    ]);

    exportTableToPDF(
      "Advance Balances",
      headers,
      data,
      "Advance_Balances.pdf"
    );
  };

  return (
    <div className="w-full min-w-0 max-w-full bg-white border border-[#00000026] rounded-xl overflow-hidden mt-6">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center p-4 sm:p-5 lg:p-6 border-b gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#4B5EAA]">
            Advance Balance Details
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            {balances.length} customers
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <SortDropdown
            value={sortBy}
            onChange={(value) => {
              setSortBy(value);
              setCurrentPage(1);
            }}
            allowDate={availableSort.allowDate}
            allowAmount={availableSort.allowAmount}
          />

          <button
            type="button"
            onClick={handleDownloadPDF}
            className="flex items-center justify-center gap-2 bg-red-100 text-red-500 px-4 py-2.5 rounded-lg font-semibold hover:bg-red-200"
          >
            <FiDownload />
            PDF
          </button>
        </div>
      </div>

      {/* Mobile and Tablet */}
      <div className="block xl:hidden w-full min-w-0 p-3 sm:p-4">
        {loading ? (
          <div className="py-10 text-center text-gray-500">
            Loading balances...
          </div>
        ) : sortedBalances.length === 0 ? (
          <div className="py-10 text-center text-gray-500">
            No balance records found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {currentBalances.map((row, index) => (
              <div
                key={row.customer_id ?? index}
                className="border border-gray-200 rounded-xl p-4 sm:p-5 bg-white"
              >
                <div className="flex flex-wrap justify-between gap-3 pb-4 mb-4 border-b">
                  <div className="min-w-0">
                    <p className="text-xs uppercase text-gray-400 font-semibold">
                      Customer
                    </p>
                    <p className="font-semibold text-[#4B5EAA] break-words">
                      {row.customer_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase text-gray-400 font-semibold">
                      Balance
                    </p>
                    <p className="font-bold text-green-600">
                      ₹ {money(row.balance)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">
                      Advance Received
                    </p>
                    <p className="font-bold text-gray-900">
                      ₹ {money(row.received)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">
                      Consumed
                    </p>
                    <p className="font-bold text-gray-700">
                      ₹ {money(row.consumed)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">
                      Last Transaction
                    </p>
                    <p className="font-medium text-gray-900 break-words">
                      {row.last_tx || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                      Utilisation
                    </p>
                    <UtilisationBar percent={row.percent} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden xl:block w-full min-w-0">
        <table className="w-full table-fixed text-left text-sm text-gray-600">
          <thead className="bg-[#F8F9FB] text-xs uppercase text-gray-400 font-bold border-b">
            <tr>
              <th className="px-3 py-4 w-[18%]">
                Customer
              </th>
              <th className="px-3 py-4 w-[17%]">
                Advance Received
              </th>
              <th className="px-3 py-4 w-[15%]">
                Consumed
              </th>
              <th className="px-3 py-4 w-[15%]">
                Balance
              </th>
              <th className="px-3 py-4 w-[20%]">
                Utilisation %
              </th>
              <th className="px-3 py-4 w-[15%]">
                Last Transaction
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center"
                >
                  Loading balances...
                </td>
              </tr>
            ) : sortedBalances.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center"
                >
                  No balance records found.
                </td>
              </tr>
            ) : (
              currentBalances.map((row, index) => (
                <tr
                  key={row.customer_id ?? index}
                  className="hover:bg-gray-50"
                >
                  <td className="px-3 py-5 font-medium text-[#4B5EAA] break-words">
                    {row.customer_name}
                  </td>

                  <td className="px-3 py-5 font-bold text-gray-900">
                    ₹ {money(row.received)}
                  </td>

                  <td className="px-3 py-5 font-semibold text-gray-700">
                    ₹ {money(row.consumed)}
                  </td>

                  <td className="px-3 py-5 font-bold text-green-600">
                    ₹ {money(row.balance)}
                  </td>

                  <td className="px-3 py-5">
                    <UtilisationBar percent={row.percent} />
                  </td>

                  <td className="px-3 py-5 font-medium text-gray-900 break-words">
                    {row.last_tx || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && sortedBalances.length > 0 && (
        <div className="px-3 py-3 border-t">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
