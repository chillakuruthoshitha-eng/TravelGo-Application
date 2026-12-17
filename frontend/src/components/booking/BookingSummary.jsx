
import React from "react";

export default function BookingSummary({
  passengers = [],
  selections = [],
  amount = 0,
  fareBreakdown = {},
  onConfirm,
  submitting = false
}) {
  return (
    <section className="booking-section">
      <h3>Booking Summary</h3>

      <p>Passengers: {passengers.length}</p>

      {selections.length > 0 && (
        <p>Selected seats: {selections.join(", ")}</p>
      )}

      <div className="fare-breakdown">
        {Object.entries(fareBreakdown).map(([key, value]) => (
          <p key={key}>
            {key}: ₹{Number(value).toLocaleString("en-IN")}
          </p>
        ))}
      </div>

      <h2>Total: ₹{Number(amount).toLocaleString("en-IN")}</h2>

      <button
        type="button"
        onClick={onConfirm}
        disabled={submitting || passengers.length === 0}
      >
        {submitting ? "Processing..." : "Confirm Booking"}
      </button>
    </section>
  );
}
