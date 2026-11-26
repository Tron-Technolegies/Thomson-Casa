
import React, { useState } from "react";
import { FiDownload } from "react-icons/fi";
import { FaMoneyBillWave, FaUniversity } from "react-icons/fa";
import { BiMoney } from "react-icons/bi";

import { exportTableToPDF } from "../../utils/pdfGenerator";
import Pagination from "../common/Pagination";
import SortDropdown from "../common/SortDropdown";

import {
  sortRecords,
  getAvailableSortFields,
} from "../../utils/sortUtils";

const getMethodIcon = (method) => {
  switch (method) {
    case "Bank Transfer":
      return (
        <FaUniversity className="text-gray-500 mr-2" />
      );

    case "Cheque":
      return (
        <FiDownload className="text-gray-500 mr-2" />
      );

    case "UPI":
      return (
        <span className="font-bold text-gray-500 mr-2">
          $
        </span>
      );

    default:
      return (
        <FaMoneyBillWave className="text-gray-500 mr-2" />
      );
  }
};

export default function AdvanceTable({
  advances = [],
  loading,
  onRecordAdvance,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const itemsPerPage = 10;

  const sortingConfig = {
    nameKeys: ["customer"],
    dateKeys: ["date"],
    amountKeys: ["amount"],
    idKeys: ["id"],
  };

  const availableSort = getAvailableSortFields(
    advances,
    sortingConfig
  );

  const sortedAdvances = sortRecords(
    advances,
    sortBy,
    sortingConfig
  );

  const totalPages = Math.ceil(
    sortedAdvances.length / itemsPerPage
  );

  const startIndex =
    (currentPage - 1) * itemsPerPage;

  const currentAdvances = sortedAdvances.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleDownloadPDF = () => {
    const headers = [
      "ID",
      "CUSTOMER",
      "AMOUNT",
      "PAYMENT METHOD",
      "REFERENCE",
      "DATE",
      "NOTE",
    ];

    const data = sortedAdvances.map((row) => [
      row.id,
      row.customer,
      `Rs. ${row.amount}`,
      row.payment_method,
      row.reference_no,
      row.date,
      row.note,
    ]);

    exportTableToPDF(
      "Advance Records",
      headers,
      data,
      "Advance_Records.pdf"
    );
  };

  return (
    <div className="w-full min-w-0 bg-white border border-[#00000026] rounded-xl overflow-hidden mt-6">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 p-4 sm:p-6 border-b border-[#00000026]">
        <h2 className="text-xl font-bold text-[#4B5EAA]">
          Records
        </h2>

        <div className="flex flex-col sm:flex-row flex-wrap sm:items-center gap-3">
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
            onClick={onRecordAdvance}
            className="flex items-center justify-center gap-2 bg-[#4B5EAA] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#3d4f92] transition cursor-pointer"
          >
            <BiMoney size={20} />
            Record Advance
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center justify-center gap-2 bg-red-100 text-red-500 px-4 py-2 rounded-lg font-semibold hover:bg-red-200 transition cursor-pointer"
          >
            <FiDownload />
            PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-[#F8F9FB] text-xs uppercase text-gray-400 font-bold border-b border-[#00000026]">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4 text-right">
                Amount (₹)
              </th>
              <th className="px-6 py-4">
                Payment Method
              </th>
              <th className="px-6 py-4">
                Reference
              </th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Note</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#00000026]">
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-4 text-center text-gray-500"
                >
                  Loading advances...
                </td>
              </tr>
            ) : advances.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-4 text-center text-gray-500"
                >
                  No advances recorded yet.
                </td>
              </tr>
            ) : (
              currentAdvances.map((row, idx) => (
                <tr
                  key={row.id ?? idx}
                  className="hover:bg-gray-50"
                >
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {row.id}
                  </td>

                  <td className="px-6 py-4 font-medium text-gray-900">
                    {row.customer}
                  </td>

                  <td className="px-6 py-4 font-bold text-gray-900 text-right">
                    ₹ {row.amount}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-lg w-fit text-sm font-semibold">
                      {getMethodIcon(row.payment_method)}
                      {row.payment_method}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {row.reference_no}
                  </td>

                  <td className="px-6 py-4">
                    {row.date}
                  </td>

                  <td className="px-6 py-4">
                    {row.note}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Existing Pagination */}
      {!loading && advances.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}
