
import React, { useState, useEffect } from "react";
import DateRange from "../components/sales/DateRange";
import OutstandingStatCard from "../components/outstanding/OutstandingStatCard";
import OutstandingTable from "../components/outstanding/OutstandingTable";
import { api } from "../services/api";

function OutstandingPayment() {
  const [customers, setCustomers] = useState([]);

  const [stats, setStats] = useState({
    total_outstanding: 0,
    pending_customers: 0,
    pending_invoices: 0,
  });

  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      // Always fetch all pending invoices across dates.
      const res = await api.get(
        "/accounts/outstanding/customers/",
        false
      );

      if (res.success) {
        setCustomers(res.customers || []);

        setStats(
          res.stats || {
            total_outstanding: 0,
            pending_customers: 0,
            pending_invoices: 0,
          }
        );
      } else {
        throw new Error(
          res.message || "Unable to load outstanding payments."
        );
      }
    } catch (err) {
      console.error(err);

      setError(
        err.message || "Unable to fetch outstanding payments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="w-full min-w-0 space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
            Outstanding Payment
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Customer-wise pending payments across all dates
          </p>
        </div>

        {/* Date selector retained for future date-based
            reporting. It does not filter pending balances. */}
        <DateRange date={date} setDate={setDate} />
      </div>

      {date && (
        <p className="text-sm text-gray-500">
          Selected date: {date}. Outstanding balances
          include all dates so previous unpaid invoices
          are not missed.
        </p>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <OutstandingStatCard
          title="Total Outstanding"
          value={money(stats.total_outstanding)}
          growth={`${stats.pending_invoices} pending invoices`}
          color="yellow"
        />

        <OutstandingStatCard
          title="Pending Customers"
          value={String(stats.pending_customers)}
          growth="customers with unpaid balances"
          color="red"
        />

        <OutstandingStatCard
          title="Pending Invoices"
          value={String(stats.pending_invoices)}
          growth="across all dates"
          color="blue"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm"
        >
          {error}

          <button
            type="button"
            onClick={fetchData}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Customer-wise outstanding */}
      {!error && (
        <OutstandingTable
          customers={customers}
          loading={loading}
          onPaymentSuccess={fetchData}
        />
      )}
    </div>
  );
}

export default OutstandingPayment;
