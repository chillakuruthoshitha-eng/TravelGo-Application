
import React, { useMemo, useState } from "react";
import SeatBooking from "./SeatBooking";
import PassengerForm from "./PassengerForm";
import BookingSummary from "./BookingSummary";

const createPassenger = () => ({
  name: "",
  age: "25",
  gender: "male"
});

export default function BusBooking({
  initialTravel,
  bus,
  onBookingConfirm,
  submitting = false
}) {
  // Accept the selected bus passed from Checkout
  const selectedBus = initialTravel || bus;

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([]);

  if (!selectedBus) {
    return <p className="notice">No bus selected. Please select a bus first.</p>;
  }

  const busDetails = {
    id: selectedBus.id || selectedBus.travelId,
    operator: selectedBus.operator || selectedBus.name || selectedBus.itemName,
    from: selectedBus.from || "Not specified",
    to: selectedBus.to || "Not specified",
    type: selectedBus.type || selectedBus.busType || "Bus",
    departure: selectedBus.departure || "Not specified",
    arrival: selectedBus.arrival || "Not specified",
    price: Number(
      selectedBus.price ??
      selectedBus.fare ??
      selectedBus.basePrice ??
      selectedBus.amount ??
      0
    )
  };

  function changeSeats(seats) {
    setSelectedSeats(seats);

    setPassengers(current =>
      seats.map((seat, index) =>
        current[index] || createPassenger()
      )
    );
  }

  const total = useMemo(() => {
    return passengers.reduce((sum, passenger) => {
      const age = Number(passenger.age);

      return sum + (
        age > 0 && age < 12
          ? busDetails.price * 0.5
          : busDetails.price
      );
    }, 0);
  }, [passengers, busDetails.price]);

  const validPassengers =
    passengers.length > 0 &&
    passengers.every(passenger =>
      passenger.name.trim() &&
      Number(passenger.age) >= 1 &&
      Number(passenger.age) <= 120
    );

  const validFemaleSeats = passengers.every((passenger, index) => {
    const seatNumber = selectedSeats[index];
    const isFemaleReserved = ["2-1", "5-1", "8-1"].includes(seatNumber);

    return !isFemaleReserved || passenger.gender === "female";
  });

  function handleConfirm() {
    if (!selectedSeats.length) {
      alert("Please select at least one seat.");
      return;
    }

    if (!validPassengers) {
      alert("Please enter valid details for every passenger.");
      return;
    }

    if (!validFemaleSeats) {
      alert("Female-reserved seats can only be assigned to female passengers.");
      return;
    }

    onBookingConfirm?.({
      category: "bus",
      travelId: busDetails.id,
      itemName: `${busDetails.operator} - ${busDetails.type}`,

      travelDetails: {
        operator: busDetails.operator,
        from: busDetails.from,
        to: busDetails.to,
        departure: busDetails.departure,
        arrival: busDetails.arrival,
        type: busDetails.type
      },

      seats: selectedSeats,
      passengers,
      travelClass: busDetails.type,
      amount: total,

      fareBreakdown: {
        "Passenger count": passengers.length,
        "Base fare": passengers.length * busDetails.price,
        "Child discount": passengers.reduce(
          (sum, passenger) =>
            sum + (
              Number(passenger.age) < 12
                ? busDetails.price * 0.5
                : 0
            ),
          0
        ),
        "Total": total
      }
    });
  }

  return (
    <div className="bus-booking-page">

      <style>{`
        .bus-booking-page {
          max-width:1000px;
          margin:25px auto;
          padding:20px;
          color:#17233c;
        }

        .bus-booking-page .booking-section {
          background:white;
          border:1px solid #e0e5ed;
          border-radius:12px;
          padding:18px;
          margin:18px 0;
        }

        .bus-booking-page .passenger-card {
          display:grid;
          gap:10px;
          padding:14px;
          margin:12px 0;
          border:1px solid #e0e5ed;
          border-radius:10px;
        }

        .bus-booking-page input,
        .bus-booking-page select {
          padding:11px;
          border:1px solid #ccd4e0;
          border-radius:7px;
          width:100%;
          box-sizing:border-box;
        }

        .bus-booking-page .booking-section button {
          background:#2168cf;
          color:white;
          padding:12px 20px;
          border:0;
          border-radius:8px;
          cursor:pointer;
        }

        .bus-booking-page button:disabled {
          opacity:.5;
          cursor:not-allowed;
        }

        .selected-bus-card {
          background:#f0f6ff;
          border:1px solid #2168cf;
          border-radius:12px;
          padding:18px;
          margin:18px 0;
        }

        .selected-bus-card h3 {
          margin-top:0;
        }
      `}</style>

      <h2>Bus Booking</h2>
      <p>Review your selected bus and choose your preferred seats.</p>

      <h3>Your Selected Bus</h3>

      <div className="selected-bus-card">
        <h3>{busDetails.operator}</h3>
        <p>{busDetails.type}</p>
        <p>{busDetails.from} → {busDetails.to}</p>
        <p>{busDetails.departure} – {busDetails.arrival}</p>
        <h3>₹{busDetails.price.toLocaleString("en-IN")} per passenger</h3>
      </div>

      <SeatBooking
        travelType="bus"
        travelId={busDetails.id}
        selectedSeats={selectedSeats}
        onSelectionChange={changeSeats}
        passengerGenders={passengers.map(p => p.gender)}
        maxSeats={6}
      />

      <PassengerForm
        passengers={passengers}
        onChange={setPassengers}
      />

      <BookingSummary
        passengers={passengers}
        selections={selectedSeats}
        amount={total}
        fareBreakdown={{
          "Passenger count": passengers.length,
          "Base fare per passenger": `₹${busDetails.price}`,
          "Total fare": `₹${total}`
        }}
        onConfirm={handleConfirm}
        submitting={submitting}
      />

    </div>
  );
}
