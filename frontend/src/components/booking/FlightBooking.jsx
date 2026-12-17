
import React, { useState } from "react";
import {
  Plane,
  Clock3,
  Armchair,
  ShieldCheck,
  Luggage,
  ArrowRight,
  CheckCircle2,
  Ticket
} from "lucide-react";

import SeatBooking from "./SeatBooking";
import PassengerForm from "./PassengerForm";
import BookingSummary from "./BookingSummary";

const flights = [
  {
    id: "fl-101",
    airline: "IndiGo",
    from: "Hyderabad",
    to: "Bengaluru",
    departure: "06:20",
    arrival: "07:50",
    duration: "1h 30m",
    stops: "Non-stop",
    price: 6499
  },
  {
    id: "fl-102",
    airline: "Air India",
    from: "Hyderabad",
    to: "Bengaluru",
    departure: "09:15",
    arrival: "11:45",
    duration: "2h 30m",
    stops: "Non-stop",
    price: 7199
  },
  {
    id: "fl-103",
    airline: "SpiceJet",
    from: "Hyderabad",
    to: "Bengaluru",
    departure: "12:30",
    arrival: "15:10",
    duration: "2h 40m",
    stops: "1 stop",
    price: 5999
  }
];

const travelClasses = [
  {
    name: "Economy",
    multiplier: 1,
    description: "Affordable and comfortable"
  },
  {
    name: "Premium Economy",
    multiplier: 1.5,
    description: "Extra comfort and space"
  },
  {
    name: "Business",
    multiplier: 2.5,
    description: "Premium travel experience"
  }
];

export default function FlightBooking({
  initialTravel,
  onBookingConfirm,
  submitting = false
}) {
  const initialFlight =
    flights.find(
      f => f.id === initialTravel?.travelId || f.id === initialTravel?.id
    ) ||
    flights.find(f => initialTravel?.itemName?.includes(f.airline)) ||
    flights.find(f => initialTravel?.airline === f.airline) ||
    flights[0];

  const [flight, setFlight] = useState(initialFlight);
  const [travelClass, setTravelClass] = useState("Economy");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [step, setStep] = useState(1);

  const selectedClass = travelClasses.find(
    item => item.name === travelClass
  );

  const passengerGenders = passengers.map(p => p.gender);

  const baseFare = Math.round(
    flight.price * selectedClass.multiplier
  );

  const subtotal = passengers.reduce((total, passenger) => {
    const age = Number(passenger.age);
    return total + (age > 0 && age < 12 ? baseFare / 2 : baseFare);
  }, 0);

  const childDiscount = passengers.reduce((total, passenger) => {
    const age = Number(passenger.age);
    return total + (age > 0 && age < 12 ? baseFare / 2 : 0);
  }, 0);

  const total = Math.round(subtotal);

  function updateSeats(seats) {
    setSelectedSeats(seats);

    setPassengers(previous => {
      return seats.map((seat, index) => {
        return previous[index] || {
          name: "",
          age: "18",
          gender: "male"
        };
      });
    });
  }

  function handlePassengerChange(updated) {
    setPassengers(updated);
  }

  function continueToPassengers() {
    if (!selectedSeats.length) {
      return;
    }

    setStep(2);
  }

  function handleConfirm() {
    if (!passengers.length) return;

    const incomplete = passengers.some(
      p => !p.name.trim() || !p.age || Number(p.age) < 1
    );

    if (incomplete) {
      alert("Please complete all passenger details.");
      return;
    }

    onBookingConfirm({
      category: "flight",
      travelId: flight.id,
      itemName: `${flight.airline} - ${flight.from} to ${flight.to}`,

      // Complete journey details for the backend and My Tickets page
      travelDetails: {
        airline: flight.airline,
        from: flight.from,
        to: flight.to,
        departure: flight.departure,
        arrival: flight.arrival,
        duration: flight.duration,
        stops: flight.stops
      },

      seats: selectedSeats,
      passengers,
      travelClass,
      amount: total,

      fareBreakdown: {
        "Travel class": travelClass,
        "Passenger count": passengers.length,
        "Base fare": Math.round(baseFare * passengers.length),
        "Child discount": Math.round(childDiscount),
        "Total": total
      }
    });
  }

  return (
    <div className="flight-booking">

      <style>{`
        .flight-booking {
          color:var(--text, #17233c);
          display:grid;
          gap:24px;
          margin-top:25px;
        }

        .flight-panel {
          background:var(--card, #fff);
          border:1px solid var(--border, #e4e9f0);
          border-radius:18px;
          padding:24px;
        }

        .flight-section-title {
          display:flex;
          align-items:center;
          gap:12px;
          margin-bottom:20px;
        }

        .flight-section-title h3 {
          margin:0;
          font-size:19px;
        }

        .flight-icon {
          width:42px;
          height:42px;
          display:grid;
          place-items:center;
          border-radius:12px;
          background:#eaf2ff;
          color:#2168cf;
        }

        .flight-details {
          display:grid;
          grid-template-columns:1fr auto 1fr;
          align-items:center;
          gap:15px;
          text-align:center;
        }

        .flight-time {
          font-size:27px;
          font-weight:800;
        }

        .flight-city {
          color:#778398;
          font-size:13px;
          margin-top:5px;
        }

        .flight-duration {
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:8px;
          color:#778398;
          font-size:12px;
        }

        .flight-line {
          display:flex;
          align-items:center;
          width:100%;
          color:#2168cf;
        }

        .flight-line span {
          height:2px;
          background:#b8c9df;
          flex:1;
        }

        .flight-meta {
          display:flex;
          flex-wrap:wrap;
          gap:18px;
          margin-top:22px;
          padding-top:18px;
          border-top:1px solid var(--border, #e4e9f0);
          color:#778398;
          font-size:13px;
        }

        .flight-meta span {
          display:flex;
          gap:7px;
          align-items:center;
        }

        .flight-class-list {
          display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:12px;
        }

        .flight-class {
          text-align:left;
          padding:17px;
          border:1px solid var(--border, #e4e9f0);
          border-radius:13px;
          background:transparent;
          color:inherit;
          cursor:pointer;
          transition:.2s;
        }

        .flight-class.active {
          border:2px solid #2875e7;
          background:#edf4ff;
          color:#174f9d;
        }

        .flight-class strong {
          display:block;
          margin-bottom:8px;
        }

        .flight-class small {
          display:block;
          color:#778398;
          line-height:1.5;
        }

        .flight-class .class-price {
          display:block;
          margin-top:13px;
          font-weight:800;
        }

        .flight-steps {
          display:flex;
          gap:10px;
          margin-bottom:20px;
        }

        .flight-step {
          flex:1;
          padding:12px;
          text-align:center;
          border-radius:10px;
          background:var(--surface, #f1f5f9);
          color:#778398;
          font-size:13px;
        }

        .flight-step.active {
          background:#eaf2ff;
          color:#2168cf;
          font-weight:700;
        }

        .flight-continue {
          width:100%;
          border:0;
          border-radius:11px;
          padding:15px;
          background:#2168cf;
          color:white;
          font-weight:700;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:10px;
          margin-top:20px;
        }

        .flight-continue:disabled {
          opacity:.5;
          cursor:not-allowed;
        }

        .flight-price {
          display:flex;
          justify-content:space-between;
          align-items:center;
          padding:15px 0;
          border-bottom:1px solid var(--border, #e4e9f0);
        }

        .flight-price.total {
          font-size:20px;
          font-weight:800;
          border:0;
        }

        @media(max-width:650px) {
          .flight-panel { padding:17px; }
          .flight-class-list { grid-template-columns:1fr; }
          .flight-time { font-size:21px; }
          .flight-details { gap:8px; }
        }
      `}</style>

      {/* FLIGHT INFORMATION */}

      <section className="flight-panel">

        <div className="flight-section-title">
          <div className="flight-icon">
            <Plane size={21} />
          </div>

          <div>
            <h3>Your selected flight</h3>
            <small>{flight.airline} · {flight.stops}</small>
          </div>
        </div>

        <div className="flight-details">

          <div>
            <div className="flight-time">{flight.departure}</div>
            <div className="flight-city">{flight.from}</div>
          </div>

          <div className="flight-duration">
            <span>{flight.duration}</span>
            <div className="flight-line">
              <span />
              <Plane size={17} />
              <span />
            </div>
            <span>{flight.stops}</span>
          </div>

          <div>
            <div className="flight-time">{flight.arrival}</div>
            <div className="flight-city">{flight.to}</div>
          </div>

        </div>

        <div className="flight-meta">
          <span><Clock3 size={16} /> {flight.duration}</span>
          <span><Luggage size={16} /> Baggage details subject to airline rules</span>
          <span><ShieldCheck size={16} /> Demo booking</span>
        </div>

      </section>


      {/* TRAVEL CLASS */}

      <section className="flight-panel">

        <div className="flight-section-title">
          <div className="flight-icon">
            <Armchair size={21} />
          </div>

          <div>
            <h3>Select travel class</h3>
            <small>Choose your preferred cabin experience</small>
          </div>
        </div>

        <div className="flight-class-list">

          {travelClasses.map(item => (
            <button
              type="button"
              key={item.name}
              className={`flight-class ${
                travelClass === item.name ? "active" : ""
              }`}
              onClick={() => setTravelClass(item.name)}
            >
              <strong>{item.name}</strong>
              <small>{item.description}</small>

              <span className="class-price">
                ₹{Math.round(
                  flight.price * item.multiplier
                ).toLocaleString("en-IN")} / person
              </span>
            </button>
          ))}

        </div>

      </section>


      {/* BOOKING STEPS */}

      <div className="flight-panel">

        <div className="flight-steps">
          <div className={`flight-step ${step === 1 ? "active" : ""}`}>
            1. Select seats
          </div>

          <div className={`flight-step ${step === 2 ? "active" : ""}`}>
            2. Passenger details
          </div>
        </div>


        {step === 1 && (
          <>
            <div className="flight-section-title">
              <div className="flight-icon">
                <Armchair size={21} />
              </div>

              <div>
                <h3>Choose your seats</h3>
                <small>Select seats for your passengers</small>
              </div>
            </div>

            <SeatBooking
              travelType="flight"
              travelId={flight.id}
              selectedSeats={selectedSeats}
              onSelectionChange={updateSeats}
              maxSeats={6}
              passengerGenders={passengerGenders}
            />

            <button
              type="button"
              className="flight-continue"
              disabled={!selectedSeats.length}
              onClick={continueToPassengers}
            >
              Continue to passenger details
              <ArrowRight size={18} />
            </button>
          </>
        )}


        {step === 2 && (
          <>
            <div className="flight-section-title">
              <div className="flight-icon">
                <CheckCircle2 size={21} />
              </div>

              <div>
                <h3>Passenger information</h3>
                <small>
                  Enter the details of all selected passengers
                </small>
              </div>
            </div>

            <PassengerForm
              passengers={passengers}
              onChange={handlePassengerChange}
            />

            <button
              type="button"
              className="flight-continue"
              onClick={() => setStep(1)}
            >
              Back to seat selection
            </button>
          </>
        )}

      </div>


      {/* FARE SUMMARY */}

      {step === 2 && (
        <section className="flight-panel">

          <div className="flight-section-title">
            <div className="flight-icon">
              <Ticket size={21} />
            </div>

            <div>
              <h3>Fare summary</h3>
              <small>Review your total booking amount</small>
            </div>
          </div>

          <div className="flight-price">
            <span>Travel class</span>
            <strong>{travelClass}</strong>
          </div>

          <div className="flight-price">
            <span>Passengers</span>
            <strong>{passengers.length}</strong>
          </div>

          <div className="flight-price">
            <span>Base fare per passenger</span>
            <strong>₹{baseFare.toLocaleString("en-IN")}</strong>
          </div>

          {childDiscount > 0 && (
            <div className="flight-price">
              <span>Child discount</span>
              <strong>
                - ₹{Math.round(childDiscount).toLocaleString("en-IN")}
              </strong>
            </div>
          )}

          <div className="flight-price">
            <span>Selected seats</span>
            <strong>{selectedSeats.join(", ")}</strong>
          </div>

          <div className="flight-price total">
            <span>Total amount</span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>

          <button
            type="button"
            className="flight-continue"
            disabled={submitting || !passengers.length}
            onClick={handleConfirm}
          >
            {submitting
              ? "Confirming booking..."
              : "Confirm flight booking"}
          </button>

        </section>
      )}

    </div>
  );
}
