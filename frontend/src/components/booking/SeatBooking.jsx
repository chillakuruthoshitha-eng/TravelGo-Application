
import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api/seats";

export default function SeatBooking({
  travelType = "bus",
  travelId = "demo-trip",
  selectedSeats = [],
  onSelectionChange,
  maxSeats = 6,
  passengerGenders = []
}) {
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const columns = travelType === "flight" ? 6 : 3;

  useEffect(() => {
    let active = true;

    async function loadSeats() {
      setLoading(true);
      setMessage("");

      try {
        const response = await fetch(
          `${API}/${travelType}/${encodeURIComponent(travelId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load seats");
        }

        if (active) {
          setSeats(data.seats || []);
          onSelectionChange([]);
        }
      } catch (error) {
        if (active) setMessage(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSeats();

    return () => {
      active = false;
    };
  }, [travelType, travelId]);

  function toggleSeat(seat) {
    if (seat.status !== "available") return;

    const alreadySelected = selectedSeats.includes(seat.number);

    if (alreadySelected) {
      onSelectionChange(
        selectedSeats.filter(number => number !== seat.number)
      );
      return;
    }

    if (selectedSeats.length >= maxSeats) {
      setMessage(`Maximum ${maxSeats} seats can be selected.`);
      return;
    }

    onSelectionChange([...selectedSeats, seat.number]);
    setMessage("");
  }

  if (loading) return <p>Loading seat layout...</p>;

  return (
    <div className="tg-seat-container">
      <style>{`
        .tg-seat-container {
          max-width:900px;
          margin:25px auto;
          padding:22px;
          background:#fff;
          border-radius:16px;
          color:#17233c;
          box-shadow:0 5px 25px #14213d12;
        }

        .tg-seat-grid {
          display:grid;
          gap:10px;
          margin:25px auto;
          width:max-content;
          max-width:100%;
        }

        .tg-seat {
          width:48px;
          height:43px;
          border:0;
          border-radius:9px;
          font-weight:700;
          cursor:pointer;
          color:white;
        }

        .tg-available { background:#20a56b; }
        .tg-occupied { background:#d84c4c; cursor:not-allowed; }
        .tg-selected { background:#2878e5; }
        .tg-female {
          outline:3px solid #e879c6;
          outline-offset:2px;
        }

        .tg-legend {
          display:flex;
          gap:15px;
          flex-wrap:wrap;
          font-size:13px;
        }

        .tg-dot {
          width:13px;
          height:13px;
          border-radius:4px;
          display:inline-block;
        }

        .tg-message {
          padding:12px;
          background:#eef4ff;
          border-radius:8px;
          margin:12px 0;
        }

        @media(max-width:500px) {
          .tg-seat-container { padding:12px; }
          .tg-seat { width:38px; height:38px; font-size:11px; }
          .tg-seat-grid { gap:6px; }
        }
      `}</style>

      <h2>{travelType === "flight" ? "Flight Seats" : "Bus Seats"}</h2>

      <p>Select your preferred available seats.</p>

      <div className="tg-legend">
        <span>🟩 Available</span>
        <span>🟥 Occupied</span>
        <span>🟦 Selected</span>
        {travelType === "bus" && <span>🩷 Female reserved</span>}
      </div>

      <div
        className="tg-seat-grid"
        style={{
          gridTemplateColumns: `repeat(${columns}, 48px)`
        }}
      >
        {seats.map(seat => {
          const isSelected = selectedSeats.includes(seat.number);

          const selectedIndex = selectedSeats.indexOf(seat.number);
          const passengerGender = passengerGenders[selectedIndex];

          const femaleRestricted =
            travelType === "bus" &&
            seat.female_only &&
            passengerGender &&
            passengerGender !== "female";

          return (
            <button
              type="button"
              key={seat.number}
              title={`${seat.number} - ${seat.status}${
                seat.female_only ? " - Female reserved" : ""
              }`}
              className={`tg-seat ${
                isSelected
                  ? "tg-selected"
                  : seat.status === "occupied"
                  ? "tg-occupied"
                  : "tg-available"
              } ${seat.female_only ? "tg-female" : ""}`}
              onClick={() => toggleSeat(seat)}
              disabled={seat.status === "occupied"}
            >
              {seat.number}
            </button>
          );
        })}
      </div>

      <p>
        Selected seats: {selectedSeats.join(", ") || "None"}
      </p>

      {message && <div className="tg-message">{message}</div>}
    </div>
  );
}
