
import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { api } from "../../services/api";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function CustomerPaymentModal({
  open,
  customer,
  onClose,
  onSuccess,
}) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [referenceNo, setReferenceNo] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentCustomer, setCurrentCustomer] = useState(null);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (!open || !customer) return;

    let active = true;

    setAmount("");
    setReferenceNo("");
    setNote("");
    setPaymentMethod("Cash");
    setError("");
    setCurrentCustomer(null);
    setFetching(true);

    const fetchLatest = async () => {
      try {
        const res = await api.get(
          "/accounts/outstanding/customers/",
          false
        );

        if (!active) return;

        const fresh = (res.customers || []).find(
          (c) => c.customer_id === customer.customer_id
        );

        if (!fresh) {
          setError("This customer has no remaining outstanding invoices.");
        } else {
          setCurrentCustomer(fresh);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load outstanding invoices."
          );
        }
      } finally {
        if (active) setFetching(false);
      }
    };

    fetchLatest();

    return () => {
      active = false;
    };
  }, [open, customer?.customer_id]);

  if (!open || !customer) return null;

  const selected = currentCustomer || {
    ...customer,
    invoices: [],
    total_outstanding: 0,
  };

  const invoices = [...(selected.invoices || [])].sort(
    (a, b) =>
      String(a.delivery_date).localeCompare(
        String(b.delivery_date)
      ) || a.invoice_id - b.invoice_id
  );

  const totalCents = Math.round(
    Number(selected.total_outstanding || 0) * 100
  );

  const entered = Number(amount);
  const enteredCents = Math.round(entered * 100);

  const isValid =
    !fetching &&
    currentCustomer !== null &&
    amount.trim() !== "" &&
    Number.isFinite(entered) &&
    entered > 0 &&
    /^\d+(\.\d{1,2})?$/.test(amount.trim()) &&
    enteredCents <= totalCents;

  let left = isValid ? enteredCents : 0;

  const allocation = invoices.map((invoice) => {
    const invoiceCents = Math.round(
      Number(invoice.balance || 0) * 100
    );

    const allocatedCents = Math.min(
      left,
      invoiceCents
    );

    left -= allocatedCents;

    return {
      ...invoice,
      allocated: allocatedCents / 100,
      remaining: (invoiceCents - allocatedCents) / 100,
    };
  });

  const submitPayment = async (event) => {
    event.preventDefault();

    if (loading || !isValid) return;

    setLoading(true);
    setError("");

    try {
      const res = await api.post(
        `/accounts/outstanding/customers/${customer.customer_id}/pay/`,
        {
          amount: amount.trim(),
          payment_method: paymentMethod,
          reference_no: referenceNo.trim(),
          note: note.trim(),
        }
      );

      if (!res.success) {
        throw new Error(
          res.message || "Payment recording failed."
        );
      }

      onClose();

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(
        err.message || "Unable to record payment."
      );

      // Reload fresh outstanding after a failed attempt.
      try {
        const res = await api.get(
          "/accounts/outstanding/customers/",
          false
        );
        const fresh = (res.customers || []).find(
          (c) => c.customer_id === customer.customer_id
        );
        setCurrentCustomer(fresh || null);
      } catch {
        // Keep the original error visible.
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-2xl max-h-[95dvh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b bg-gray-50">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold">
              Record Customer Payment
            </h2>
            <p className="text-sm text-gray-500 break-words">
              {customer.customer}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1 text-gray-500 hover:text-gray-800"
          >
            <IoClose size={24} />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={submitPayment}
          className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5"
        >
          {fetching ? (
            <p className="text-center text-gray-500 py-6">
              Loading latest outstanding invoices...
            </p>
          ) : (
            <>
              {/* Summary */}
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm text-blue-700">
                  Total Customer Outstanding
                </p>

                <p className="text-2xl font-bold text-blue-800 mt-1">
                  {money(selected.total_outstanding)}
                </p>

                <p className="text-xs text-blue-600 mt-2">
                  {invoices.length} pending invoices
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 text-red-600 border border-red-200 p-3 text-sm"
                >
                  {error}
                </div>
              )}

              {/* Payment Amount */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Payment Amount (₹)
                </label>

                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value)
                    }
                    placeholder="Enter payment amount"
                    className="min-w-0 flex-1 border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[#4B5EAA]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setAmount(
                        (totalCents / 100).toFixed(2)
                      )
                    }
                    className="shrink-0 px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-semibold"
                  >
                    Pay Full
                  </button>
                </div>

                {amount !== "" && !isValid && (
                  <p className="text-xs text-red-600 mt-2">
                    Enter a valid amount not exceeding
                    {" "}{money(totalCents / 100)}.
                  </p>
                )}
              </div>

              {/* Method */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Payment Method
                </label>

                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">
                    Bank Transfer
                  </option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              {/* Reference */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reference No (Optional)
                </label>

                <input
                  value={referenceNo}
                  onChange={(e) =>
                    setReferenceNo(e.target.value)
                  }
                  placeholder="Transaction ID / Cheque No"
                  maxLength={100}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Note (Optional)
                </label>

                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) =>
                    setNote(e.target.value)
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                  placeholder="Additional details..."
                />
              </div>

              {/* Allocation preview */}
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 p-3 font-semibold text-sm">
                  Payment Allocation (Oldest First)
                </div>

                <div className="divide-y">
                  {allocation.map((invoice) => (
                    <div
                      key={invoice.invoice_id}
                      className="p-3 flex flex-wrap justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#4B5EAA]">
                          {invoice.id}
                        </p>
                        <p className="text-xs text-gray-500">
                          {invoice.due_date}
                        </p>
                        <p className="text-xs text-gray-500">
                          Due: {money(invoice.balance)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold text-green-600">
                          Pay: {money(invoice.allocated)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Remaining: {money(invoice.remaining)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Remaining */}
              <div className="flex justify-between items-center gap-3 border-t pt-4">
                <span className="font-semibold text-gray-700">
                  Remaining Outstanding
                </span>

                <span className="font-bold text-red-600">
                  {money(
                    (totalCents -
                      (isValid ? enteredCents : 0)) / 100
                  )}
                </span>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg py-3 font-semibold"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isValid || loading}
              className="flex-1 bg-[#4B5EAA] hover:bg-[#3f518f] text-white rounded-lg py-3 font-semibold disabled:opacity-50"
            >
              {loading
                ? "Recording..."
                : "Record Customer Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CustomerPaymentModal;
