
import React, { useState } from "react";
import {
  FiTrash2,
  FiEdit2,
  FiEye,
} from "react-icons/fi";
import Pagination from "../common/Pagination";
import SortDropdown from "../common/SortDropdown";
import {
  sortRecords,
  getAvailableSortFields,
} from "../../utils/sortUtils";

const getTypeColor = (type) => {
  switch (type?.toLowerCase()) {
    case "wholesale":
      return "bg-purple-100 text-purple-700";
    case "regular":
      return "bg-blue-100 text-blue-700";
    case "new_customer":
      return "bg-indigo-100 text-indigo-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getStatusColor = (status) =>
  status?.toLowerCase() === "active"
    ? "bg-green-100 text-green-700"
    : "bg-gray-100 text-gray-600";

const getScoreColor = (score) => {
  if (score >= 80) return "bg-green-100 text-green-700";
  if (score >= 50) return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-700";
};

export default function CustomerTable({
  customers = [],
  loading,
  onPreview,
  onEdit,
  onDelete,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("az");
  const itemsPerPage = 10;

  const sortingConfig = {
    nameKeys: ["customer_name"],
    dateKeys: ["created_at", "date_joined"],
    amountKeys: [],
    idKeys: ["id"],
  };

  const availableSort = getAvailableSortFields(
    customers,
    sortingConfig
  );

  const sortedCustomers = sortRecords(
    customers,
    sortBy,
    sortingConfig
  );

  const totalPages = Math.ceil(
    sortedCustomers.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentCustomers = sortedCustomers.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="flex flex-col w-full min-w-0 max-w-full overflow-hidden">

      {/* Sorting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 border-b border-gray-200">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Customer Records
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {customers.length} customers
          </p>
        </div>

        <SortDropdown
          value={sortBy}
          onChange={(value) => {
            setSortBy(value);
            setCurrentPage(1);
          }}
          allowDate={availableSort.allowDate}
          allowAmount={false}
        />
      </div>

      <table className="block w-full text-left text-sm text-gray-600 lg:table lg:table-auto">

        <thead className="hidden lg:table-header-group bg-[#F7F7F7] text-xs uppercase text-gray-500 font-semibold border-b">
          <tr>
            <th className="px-3 xl:px-6 py-4">Customer</th>
            <th className="px-3 xl:px-6 py-4">Company</th>
            <th className="px-3 xl:px-6 py-4">Phone</th>
            <th className="px-3 xl:px-6 py-4">Address</th>
            <th className="px-3 xl:px-6 py-4 text-center">
              Score
            </th>
            <th className="px-3 xl:px-6 py-4 text-center">
              Customer Type
            </th>
            <th className="px-3 xl:px-6 py-4 text-center">
              Status
            </th>
            <th className="px-3 xl:px-6 py-4 text-center">
              Action
            </th>
          </tr>
        </thead>

        <tbody className="block lg:table-row-group lg:divide-y lg:divide-gray-100">
          {loading ? (
            <tr className="block lg:table-row">
              <td
                colSpan={8}
                className="block lg:table-cell px-6 py-8 text-center"
              >
                Loading customers...
              </td>
            </tr>
          ) : customers.length === 0 ? (
            <tr className="block lg:table-row">
              <td
                colSpan={8}
                className="block lg:table-cell px-6 py-8 text-center"
              >
                No customers found.
              </td>
            </tr>
          ) : (
            currentCustomers.map((cust) => (
              <tr
                key={cust.id}
                onClick={() => onPreview?.(cust)}
                className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 sm:p-5 mx-2 sm:mx-3 my-3 border border-gray-200 rounded-xl bg-white shadow-sm hover:bg-gray-50 cursor-pointer lg:table-row lg:m-0 lg:p-0 lg:border-0 lg:rounded-none lg:shadow-none"
              >
                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 xl:lg:px-6 lg:py-5 font-semibold text-gray-900">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Customer
                  </span>
                  <span className="break-words">
                    {cust.customer_name}
                  </span>
                </td>

                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 lg:py-5">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Company
                  </span>
                  <span className="break-words">
                    {cust.company_name || "—"}
                  </span>
                </td>

                <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Phone
                  </span>
                  <span className="break-all">
                    {cust.phone || "—"}
                  </span>
                </td>

                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 lg:py-5">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Address
                  </span>
                  <span className="break-words">
                    {cust.address || "—"}
                  </span>
                </td>

                <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5 lg:text-center">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Score
                  </span>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getScoreColor(
                      cust.performance_score
                    )}`}
                  >
                    {cust.performance_score ?? 0} / 100
                  </span>
                </td>

                <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 lg:py-5 lg:text-center">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Customer Type
                  </span>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getTypeColor(
                      cust.customer_type
                    )}`}
                  >
                    {cust.customer_type?.replaceAll("_", " ") || "—"}
                  </span>
                </td>

                <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5 lg:text-center">
                  <span className="block text-xs text-gray-400 lg:hidden">
                    Status
                  </span>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                      cust.status
                    )}`}
                  >
                    {cust.status || "—"}
                  </span>
                </td>

                <td
                  className="col-span-2 sm:col-span-1 lg:table-cell lg:px-3 lg:py-5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="flex items-center gap-2 lg:justify-center">
                    <button
                      type="button"
                      title="Preview"
                      aria-label="Preview customer"
                      onClick={() => onPreview?.(cust)}
                      className="p-2 text-gray-500 hover:text-[#4B5EAA] hover:bg-blue-50 rounded-lg"
                    >
                      <FiEye size={18} />
                    </button>

                    <button
                      type="button"
                      title="Edit"
                      aria-label="Edit customer"
                      onClick={() => onEdit?.(cust)}
                      className="p-2 text-gray-500 hover:text-[#4B5EAA] hover:bg-blue-50 rounded-lg"
                    >
                      <FiEdit2 size={18} />
                    </button>

                    <button
                      type="button"
                      title="Delete"
                      aria-label="Delete customer"
                      onClick={() => onDelete?.(cust.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {!loading && sortedCustomers.length > 0 && (
        <div className="px-3 py-3 border-t border-gray-100">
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
