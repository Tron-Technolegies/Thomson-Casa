
import React, { useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import Pagination from "../common/Pagination";
import SortDropdown from "../common/SortDropdown";
import {
  sortRecords,
  getAvailableSortFields,
} from "../../utils/sortUtils";

const getStatusStyle = (status) => {
  switch (status) {
    case "Delivered":
      return "bg-green-100 text-green-600";
    case "Cutting":
      return "bg-blue-100 text-blue-600";
    case "Ready":
      return "bg-purple-100 text-purple-600";
    case "Pending":
      return "bg-orange-100 text-orange-500";
    case "Cancelled":
      return "bg-red-100 text-red-500";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function OrderTable({
  orders = [],
  loading,
  activeTab,
  setActiveTab,
  dateFilter,
  setDateFilter,
  onEdit,
  onDelete,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");
  const itemsPerPage = 10;

  const sortingConfig = {
    nameKeys: ["customer"],
    dateKeys: ["created_at", "delivery_date"],
    amountKeys: [],
    idKeys: ["id"],
  };

  const availableSort = getAvailableSortFields(
    orders,
    sortingConfig
  );

  const sortedOrders = sortRecords(
    orders,
    sortBy,
    sortingConfig
  );

  const totalPages = Math.ceil(
    sortedOrders.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentOrders = sortedOrders.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const getDisplayItems = (order) =>
    order.items && order.items.length > 0
      ? order.items
      : [
          {
            chicken_type: order.chicken_type,
            weight: order.weight,
          },
        ];

  const getChickenTypes = (items) =>
    [
      ...new Set(
        items.map((item) => item.chicken_type).filter(Boolean)
      ),
    ].join(" + ");

  const getTotalWeight = (items) =>
    items.reduce(
      (sum, item) => sum + Number(item.weight || 0),
      0
    );

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleDateString("en-IN");
  };

  return (
    <div className="w-full min-w-0 max-w-full">
      <div className="bg-white border border-[#00000026] rounded-xl overflow-hidden">

        {/* Sorting */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-200">
          <div>
            <h2 className="font-semibold text-gray-800">
              Order Records
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {orders.length} orders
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

        {/* Responsive Table */}
        <table className="block w-full text-left text-sm text-gray-600 lg:table lg:table-auto">
          <thead className="hidden lg:table-header-group bg-[#F8F9FB] text-xs uppercase text-gray-400 font-bold border-b">
            <tr>
              <th className="px-3 xl:px-6 py-4">Order No</th>
              <th className="px-3 xl:px-6 py-4">Customer</th>
              <th className="px-3 xl:px-6 py-4">Date</th>
              <th className="px-3 xl:px-6 py-4">Delivery</th>
              <th className="px-3 xl:px-6 py-4">Chicken Type</th>
              <th className="px-3 xl:px-6 py-4">Weight</th>
              <th className="px-3 xl:px-6 py-4 text-center">
                Status
              </th>
              <th className="px-3 xl:px-6 py-4 text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="block lg:table-row-group lg:divide-y lg:divide-gray-200">
            {loading ? (
              <tr className="block lg:table-row">
                <td
                  colSpan={8}
                  className="block lg:table-cell px-6 py-8 text-center text-gray-500"
                >
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr className="block lg:table-row">
                <td
                  colSpan={8}
                  className="block lg:table-cell px-6 py-8 text-center text-gray-500"
                >
                  No orders found.
                </td>
              </tr>
            ) : (
              currentOrders.map((order) => {
                const displayItems = getDisplayItems(order);
                const types = getChickenTypes(displayItems);
                const totalWeight = getTotalWeight(displayItems);

                return (
                  <tr
                    key={order.id}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 sm:p-5 mx-2 my-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 lg:table-row lg:m-0 lg:p-0 lg:border-0 lg:rounded-none"
                  >
                    <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 xl:lg:px-6 lg:py-5 font-bold text-[#4B5EAA]">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Order No
                      </span>
                      {order.order_number}
                    </td>

                    <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 lg:py-5 font-medium text-gray-900 break-words">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Customer
                      </span>
                      {order.customer}
                    </td>

                    <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Date
                      </span>
                      {formatDate(order.created_at)}
                    </td>

                    <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Delivery
                      </span>
                      {formatDate(order.delivery_date)}
                    </td>

                    <td className="col-span-2 sm:col-span-1 min-w-0 lg:table-cell lg:px-3 lg:py-5 break-words">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Chicken Type
                      </span>
                      {types || "—"}
                    </td>

                    <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5 font-semibold">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Weight
                      </span>
                      {totalWeight.toFixed(2)} Kg
                    </td>

                    <td className="min-w-0 lg:table-cell lg:px-3 lg:py-5 lg:text-center">
                      <span className="block text-xs text-gray-400 lg:hidden">
                        Status
                      </span>
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="col-span-2 sm:col-span-1 lg:table-cell lg:px-3 lg:py-5">
                      <div className="flex items-center gap-3 lg:justify-center">
                        <button
                          type="button"
                          onClick={() => onEdit?.(order)}
                          className="p-2 text-gray-600 hover:text-[#4B5EAA] hover:bg-blue-50 rounded-lg"
                          aria-label="Edit order"
                        >
                          <FiEdit2 size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete?.(order)}
                          className="p-2 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-lg"
                          aria-label="Delete order"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {!loading && sortedOrders.length > 0 && (
          <div className="px-3 py-3 border-t border-gray-100">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
