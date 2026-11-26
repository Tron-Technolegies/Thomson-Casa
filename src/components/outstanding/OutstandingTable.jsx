
import React, { useState } from "react";
import {
  FaMoneyBillWave,
  FaFilePdf,
} from "react-icons/fa";
import {
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";

import RecordPaymentModal from "../invoice/RecordPaymentModal";
import CustomerPaymentModal from "./CustomerPaymentModal";
import SortDropdown from "../common/SortDropdown";
import {
  sortRecords,
  getAvailableSortFields,
} from "../../utils/sortUtils";
import { BASE_URL } from "../../services/api";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const badge = {
  Overdue: "bg-red-100 text-red-600",
  Partial: "bg-yellow-100 text-yellow-700",
  Unpaid: "bg-orange-100 text-orange-600",
};

function OutstandingTable({
  customers = [],
  loading = false,
  onPaymentSuccess,
}) {
  const [sortBy, setSortBy] = useState("newest");
  const [expandedCustomer, setExpandedCustomer] =
    useState(null);
  const [selectedCustomer, setSelectedCustomer] =
    useState(null);
  const [selectedInvoice, setSelectedInvoice] =
    useState(null);
  const [openCustomerModal, setOpenCustomerModal] =
    useState(false);
  const [openInvoiceModal, setOpenInvoiceModal] =
    useState(false);

  const sortingConfig = {
    nameKeys: ["customer"],
    dateKeys: ["latest_order_date"],
    amountKeys: ["total_outstanding"],
    idKeys: ["customer_id"],
  };

  const preparedCustomers = customers.map((customer) => {
    const dates = (customer.invoices || [])
      .map((invoice) => invoice.delivery_date)
      .filter(Boolean)
      .sort();

    return {
      ...customer,
      latest_order_date: dates.at(-1) || null,
    };
  });

  const availableSort = getAvailableSortFields(
    preparedCustomers,
    sortingConfig
  );

  const sortedCustomers = sortRecords(
    preparedCustomers,
    sortBy,
    sortingConfig
  );

  const openCustomerPayment = (customer) => {
    setSelectedCustomer(customer);
    setOpenCustomerModal(true);
  };

  const openInvoicePayment = (invoice) => {
    setSelectedInvoice(invoice);
    setOpenInvoiceModal(true);
  };

  return (
    <>
      <div className="w-full min-w-0 bg-white border border-[#00000026] rounded-2xl overflow-hidden">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 sm:p-6 border-b">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold">
              Outstanding Payment Details
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Customer-wise pending invoice summary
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
                  `${BASE_URL}/accounts/outstanding/pdf/?sort_by=${encodeURIComponent(
                    sortBy
                  )}`,
                  "_blank"
                )
              }
              className="flex items-center justify-center gap-2 bg-red-100 text-red-500 px-4 py-2 rounded-lg font-semibold hover:bg-red-200"
            >
              <FaFilePdf />
              PDF
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-gray-500">
            Loading outstanding customers...
          </div>
        ) : sortedCustomers.length === 0 ? (
          <div className="py-10 text-center text-gray-500">
            No outstanding payments found.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {/* Desktop headings */}
            <div className="hidden lg:grid grid-cols-12 gap-3 px-5 py-4 bg-gray-50 text-xs font-bold uppercase text-gray-500">
              <div className="col-span-4">
                Customer
              </div>
              <div className="col-span-2 text-center">
                Pending Invoices
              </div>
              <div className="col-span-3">
                Total Outstanding
              </div>
              <div className="col-span-3 text-center">
                Action
              </div>
            </div>

            {sortedCustomers.map((customer) => {
              const expanded =
                expandedCustomer === customer.customer_id;

              const invoices = sortRecords(
                customer.invoices || [],
                sortBy,
                {
                  nameKeys: ["id"],
                  dateKeys: ["delivery_date"],
                  amountKeys: ["balance"],
                  idKeys: ["invoice_id"],
                }
              );

              return (
                <div
                  key={customer.customer_id}
                  className="w-full min-w-0"
                >
                  {/* Customer Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-center p-4 sm:p-5 hover:bg-gray-50">

                    <div className="lg:col-span-4 min-w-0">
                      <p className="font-bold text-gray-900 break-words">
                        {customer.customer}
                      </p>

                      <p className="text-xs text-gray-500 mt-1 break-words">
                        {customer.company || ""}
                      </p>
                    </div>

                    <div className="lg:col-span-2 lg:text-center">
                      <p className="text-xs text-gray-400 lg:hidden mb-1">
                        Pending Invoices
                      </p>

                      <span className="inline-flex rounded-full bg-yellow-50 text-yellow-800 px-3 py-1 text-sm font-semibold">
                        {customer.invoice_count}
                      </span>
                    </div>

                    <div className="lg:col-span-3">
                      <p className="text-xs text-gray-400 lg:hidden mb-1">
                        Total Outstanding
                      </p>

                      <p className="font-bold text-red-600 text-base break-all">
                        {money(customer.total_outstanding)}
                      </p>
                    </div>

                    <div className="lg:col-span-3 flex flex-wrap gap-2 lg:justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCustomer(
                            expanded
                              ? null
                              : customer.customer_id
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-50 text-indigo-700 px-3 py-2 text-sm font-semibold hover:bg-indigo-100"
                      >
                        {expanded ? (
                          <FiChevronUp />
                        ) : (
                          <FiChevronDown />
                        )}

                        {expanded
                          ? "Hide Details"
                          : "View Details"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openCustomerPayment(customer)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-semibold hover:bg-green-700"
                      >
                        <FaMoneyBillWave />
                        Pay
                      </button>
                    </div>
                  </div>

                  {/* Expanded Invoice Details */}
                  {expanded && (
                    <div className="bg-gray-50 border-t border-gray-200 p-3 sm:p-5">
                      <h3 className="font-semibold text-gray-800 mb-4">
                        Pending invoices — {customer.customer}
                      </h3>

                      <div className="space-y-3">
                        {invoices.map((invoice) => (
                          <div
                            key={invoice.invoice_id}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-gray-200 rounded-xl p-4"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-[#4B5EAA]">
                                {invoice.id}
                              </p>

                              <p className="text-sm text-gray-500 mt-1">
                                Due: {invoice.due_date}
                              </p>

                              <span
                                className={`inline-block mt-2 rounded-full px-3 py-1 text-xs font-bold ${
                                  badge[invoice.status] ||
                                  badge.Unpaid
                                }`}
                              >
                                {invoice.status}
                              </span>
                            </div>

                            <div className="flex flex-wrap sm:items-center gap-3 sm:gap-5">
                              <div>
                                <p className="text-xs text-gray-400">
                                  Balance
                                </p>

                                <p className="font-bold text-red-600">
                                  {money(invoice.balance)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  openInvoicePayment(invoice)
                                }
                                className="bg-green-50 text-green-700 hover:bg-green-100 px-4 py-2 rounded-lg text-sm font-semibold"
                              >
                                Pay Invoice
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 pt-4 border-t">
                        <p className="font-bold">
                          Customer Total:{" "}
                          <span className="text-red-600">
                            {money(customer.total_outstanding)}
                          </span>
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            openCustomerPayment(customer)
                          }
                          className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-5 py-3 font-semibold text-sm"
                        >
                          Pay Customer Outstanding
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Customer-wise Payment Modal */}
      <CustomerPaymentModal
        open={openCustomerModal}
        customer={selectedCustomer}
        onClose={() => {
          setOpenCustomerModal(false);
          setSelectedCustomer(null);
        }}
        onSuccess={onPaymentSuccess}
      />

      {/* Existing Individual Invoice Payment Modal */}
      <RecordPaymentModal
        open={openInvoiceModal}
        invoice={selectedInvoice}
        onClose={() => {
          setOpenInvoiceModal(false);
          setSelectedInvoice(null);
        }}
        onSuccess={onPaymentSuccess}
      />
    </>
  );
}

export default OutstandingTable;
