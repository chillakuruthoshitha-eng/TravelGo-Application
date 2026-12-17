
import React, { useMemo, useState } from "react";
import PassengerForm from "./PassengerForm";
import BookingSummary from "./BookingSummary";

const trainClasses = {
  SL: { name: "Sleeper", multiplier: 1 },
  "3A": { name: "AC 3 Tier", multiplier: 1.6 },
  "2A": { name: "AC 2 Tier", multiplier: 2.2 },
  "1A": { name: "AC First Class", multiplier: 3 }
};

const berthOptions = [
  "No Preference",
  "Lower",
  "Middle",
  "Upper",
  "Side Lower",
  "Side Upper"
];

const createPassenger = () => ({
  name: "",
  age: "25",
  gender: "male"
});

export default function TrainBooking({
  train,
  onBookingConfirm,
  submitting = false
}) {
  const [travelClass, setTravelClass] = useState("SL");
  const [berthPreference, setBerthPreference] = useState("No Preference");
  const [passengers, setPassengers] = useState([createPassenger()]);

  // Use the train selected on the previous page.
  const selectedTrain = train;

  const baseFare = Number(
  selectedTrain?.price ??
  selectedTrain?.fare ??
  selectedTrain?.basePrice ??
  selectedTrain?.amount ??
  0
);

  const basePrice = Math.round(
    baseFare * trainClasses[travelClass].multiplier
  );

  const total = useMemo(() => {
    return passengers.reduce((sum, passenger) => {
      const age = Number(passenger.age);
      return sum + (age < 12 ? basePrice * 0.5 : basePrice);
    }, 0);
  }, [passengers, basePrice]);

  const validPassengers =
    passengers.length > 0 &&
    passengers.every(passenger =>
      passenger.name.trim() &&
      Number(passenger.age) >= 1 &&
      Number(passenger.age) <= 120
    );

  function addPassenger() {
    if (passengers.length >= 6) {
      alert("Maximum 6 passengers allowed.");
      return;
    }

    setPassengers(current => [
      ...current,
      createPassenger()
    ]);
  }

  function handleConfirm() {
    if (!selectedTrain) {
      alert("Please select a train.");
      return;
    }

    if (!validPassengers) {
      alert("Please enter valid details for every passenger.");
      return;
    }

    const trainName =
      selectedTrain.name ||
      selectedTrain.trainName ||
      selectedTrain.itemName ||
      "Selected Train";

    const trainNumber =
      selectedTrain.number ||
      selectedTrain.trainNumber ||
      "";

    const from =
      selectedTrain.from ||
      selectedTrain.source ||
      "";

    const to =
      selectedTrain.to ||
      selectedTrain.destination ||
      "";

    const departure = selectedTrain.departure || "";
    const arrival = selectedTrain.arrival || "";
    const duration = selectedTrain.duration || "";

    onBookingConfirm?.({
      category: "train",

      travelId:
        selectedTrain.id ||
        selectedTrain.travelId,

      itemName: `${trainName}${trainNumber ? ` (${trainNumber})` : ""}: ${from} to ${to}`,

      travelDetails: {
        trainName,
        trainNumber,
        from,
        to,
        departure,
        arrival,
        duration
      },

      seats: [],
      passengers,
      travelClass,
      berthPreference,
      amount: total,

      fareBreakdown: {
        "Selected train": trainName,
        "Train number": trainNumber,
        "Passenger count": passengers.length,
        "Base fare per passenger": basePrice,
        "Travel class": trainClasses[travelClass].name,
        "Child discount": passengers.reduce(
          (sum, passenger) =>
            sum + (
              Number(passenger.age) < 12
                ? basePrice * 0.5
                : 0
            ),
          0
        ),
        "Total": total
      }
    });
  }

  if (!selectedTrain) {
    return (
      <div className="empty-state">
        No train selected. Please go back and select a train.
      </div>
    );
  }

  const trainName =
    selectedTrain.name ||
    selectedTrain.trainName ||
    selectedTrain.itemName ||
    "Selected Train";

  const trainNumber =
    selectedTrain.number ||
    selectedTrain.trainNumber ||
    "";

  const from =
    selectedTrain.from ||
    selectedTrain.source ||
    "";

  const to =
    selectedTrain.to ||
    selectedTrain.destination ||
    "";

  return (
    <div className="train-booking-page">

      <style>{`
        .train-booking-page {
          max-width:1000px;
          margin:25px auto;
          padding:20px;
          color:#17233c;
        }

        .train-booking-page .booking-section {
          background:white;
          border:1px solid #e0e5ed;
          border-radius:12px;
          padding:18px;
          margin:18px 0;
        }

        .train-booking-page .train-option {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:15px;
          padding:20px;
          margin:15px 0;
          border:2px solid #2168cf;
          background:#f0f6ff;
          border-radius:12px;
        }

        .train-booking-page select {
          width:100%;
          padding:12px;
          border:1px solid #ccd4e0;
          border-radius:8px;
          margin:8px 0 15px;
        }

        .train-booking-page .passenger-card {
          display:grid;
          gap:10px;
          padding:14px;
          margin:12px 0;
          border:1px solid #e0e5ed;
          border-radius:10px;
        }

        .train-booking-page input {
          padding:11px;
          border:1px solid #ccd4e0;
          border-radius:7px;
          width:100%;
          box-sizing:border-box;
        }

        .train-booking-page .add-passenger {
          background:#eef4ff;
          color:#2168cf;
          padding:10px 16px;
          border:1px solid #2168cf;
          border-radius:8px;
          cursor:pointer;
        }

        .train-booking-page .add-passenger:disabled {
          opacity:0.5;
          cursor:not-allowed;
        }

        .train-booking-page .selected-label {
          color:#2168cf;
          font-size:13px;
          font-weight:600;
          margin-bottom:8px;
          display:block;
        }
      `}</style>

      <h2>Train Booking</h2>

      <p>
        Review your selected train and enter passenger details.
      </p>

      {/* Selected train only */}
      <section className="booking-section">

        <span className="selected-label">
          YOUR SELECTED TRAIN
        </span>

        <div className="train-option">

          <div>
            <h3>{trainName}</h3>

            {trainNumber && (
              <p>Train No: {trainNumber}</p>
            )}

            <p>
              {from} → {to}
            </p>

            <p>
              {departureTime()}
            </p>

            <small>
              Journey duration: {selectedTrain.duration || "Not available"}
            </small>
          </div>

          <div>
            <h3>
              ₹{baseFare.toLocaleString("en-IN")}
            </h3>
            <small>Starting fare</small>
          </div>

        </div>

        <h3>Choose Travel Class</h3>

        <select
          value={travelClass}
          onChange={event => setTravelClass(event.target.value)}
        >
          {Object.entries(trainClasses).map(([code, details]) => (
            <option key={code} value={code}>
              {code} - {details.name}
            </option>
          ))}
        </select>

        <h3>Berth Preference</h3>

        <select
          value={berthPreference}
          onChange={event => setBerthPreference(event.target.value)}
        >
          {berthOptions.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <p>
          Fare per passenger: ₹{basePrice.toLocaleString("en-IN")}
        </p>

        <small>
          Berth preference is subject to availability and is not guaranteed.
        </small>

      </section>

      <PassengerForm
        passengers={passengers}
        onChange={setPassengers}
      />

      <button
        type="button"
        className="add-passenger"
        onClick={addPassenger}
        disabled={passengers.length >= 6}
      >
        + Add Passenger
      </button>

      <BookingSummary
        passengers={passengers}
        amount={total}
        fareBreakdown={{
          "Selected train": trainName,
          "Train number": trainNumber,
          "Travel class": trainClasses[travelClass].name,
          "Berth preference": berthPreference,
          "Fare per passenger": `₹${basePrice}`,
          "Total fare": `₹${total}`
        }}
        onConfirm={handleConfirm}
        submitting={submitting}
      />

    </div>
  );

  function departureTime() {
    return `Departure: ${selectedTrain.departure || "N/A"} | Arrival: ${selectedTrain.arrival || "N/A"}`;
  }
}
