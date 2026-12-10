
import React, { useState } from "react";

import {
  FiFileText,
  FiCreditCard,
  FiShoppingCart,
} from "react-icons/fi";

import { MdOutlineAccountBalanceWallet } from "react-icons/md";

import SalesReports from "../components/reports/SalesReports";
import BalanceAmountReport from "../components/reports/BalanceAmountReport";
import ReceiptPaymentReport from "../components/reports/ReceiptPaymentReport";

export default function Reports() {
  const [activeTab, setActiveTab] = useState("Sales Report");
  const [period, setPeriod] = useState("Daily");

  const tabs = [
    {
      name: "Sales Report",
      icon: <FiFileText size={16} />,
    },
    {
      name: "Balance Amount Details",
      icon: <MdOutlineAccountBalanceWallet size={17} />,
    },
    {
      name: "Receipt & Payment",
      icon: <FiCreditCard size={16} />,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] pb-10">

      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Reports
        </h1>

        {/* Period selector for existing reports */}
        {activeTab !== "Receipt & Payment" && (
          <div className="flex max-w-full overflow-x-auto rounded-xl border border-gray-200 bg-white p-1">
            {["Daily", "Weekly", "Monthly"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setPeriod(option)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:px-5 ${
                  period === option
                    ? "bg-[#4B5EAA] text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {option === "Daily" && <FiFileText size={14} />}
                {option === "Weekly" && <span>₹</span>}
                {option === "Monthly" && <FiShoppingCart size={14} />}
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Report Tabs */}
      <div className="mb-7 flex items-center gap-2 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            type="button"
            onClick={() => setActiveTab(tab.name)}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:px-5 ${
              activeTab === tab.name
                ? "bg-[#4B5EAA] text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {tab.icon}
            {tab.name}
          </button>
        ))}
      </div>

      {/* Individual Report Contents */}
      {activeTab === "Sales Report" && (
        <SalesReports period={period} />
      )}

      {activeTab === "Balance Amount Details" && (
        <BalanceAmountReport period={period} />
      )}

      {activeTab === "Receipt & Payment" && (
        <ReceiptPaymentReport />
      )}
    </div>
  );
}
