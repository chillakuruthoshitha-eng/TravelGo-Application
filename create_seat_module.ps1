
$ErrorActionPreference = "Stop"

$root = Get-Location

# Create folders
$folders = @(
    "frontend/src/components/booking",
    "backend/routes"
)

foreach ($folder in $folders) {
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
}

# ---------------------------------------
# FILE 1: React Seat Booking Component
# ---------------------------------------

$frontend = @'
import React, { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000/api/seats";

const config = {
  flight: { columns: 6, rows: 8, price: 4500, label: "Flight Seats" },
  bus: { columns: 3, rows: 10, price: 900, label: "Bus Seats" },
  train: { columns: 4, rows: 10, price: 1200, label: "Train Berths" }
};

export default function SeatBooking({
  travelType = "bus",
  travelId = "demo-trip",
  basePrice
}) {
  const type = config[travelType] ? travelType : "bus";
  const settings = config[type];

  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const price = Number(basePrice || settings.price);

  useEffect(() => {
    loadSeats();
  }, [type, travelId]);

  async function loadSeats() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/${type}/${encodeURIComponent(travelId)}`
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to load seats");

      setSeats(data.seats || []);
      setSelected([]);
      setPassengers([]);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleSeat(seat) {
    if (seat.status !== "available") return;

    setSelected(current => {
      const exists = current.includes(seat.number);
      const next = exists
        ? current.filter(id => id !== seat.number)
        : [...current, seat.number];

      setPassengers(old => {
        return next.map((id, index) =>
          old.find(p => p.seat === id) || {
            seat: id,
            name: "",
            age: 25,
            gender: "male"
          }
        );
      });

      return next;
    });
  }

  function updatePassenger(index, field, value) {
    setPassengers(current =>
      current.map((p, i) =>
        i === index ? { ...p, [field]: value } : p
      )
    );
  }

  const total = useMemo(() => {
    return passengers.reduce((sum, p) => {
      const age = Number(p.age);
      return sum + (age < 12 ? price * 0.5 : price);
    }, 0);
  }, [passengers, price]);

  async function confirmBooking() {
    if (!selected.length) {
      setMessage("Please select at least one seat.");
      return;
    }

    if (passengers.some(p => !p.name.trim() || !p.age || p.age < 1 || p.age > 120)) {
      setMessage("Enter a valid name and age for every passenger.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          travel_type: type,
          travel_id: travelId,
          seats: selected,
          passengers
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Booking failed");

      setMessage(`Demo booking successful! Booking ID: ${data.booking_id}`);
      setSelected([]);
      setPassengers([]);
      await loadSeats();
    } catch (error) {
      setMessage(error.message);
      await loadSeats();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading seat layout...</p>;

  return (
    <div className="tg-seat-container">
      <style>{`
        .tg-seat-container { max-width:900px; margin:25px auto; padding:22px;
          background:#fff; border-radius:16px; color:#17233c;
          box-shadow:0 5px 25px #14213d12; }
        .tg-seat-grid { display:grid; gap:10px; margin:25px auto;
          width:max-content; max-width:100%; }
        .tg-seat { width:48px; height:43px; border:0; border-radius:9px;
          font-weight:700; cursor:pointer; color:white; }
        .tg-available { background:#20a56b; }
        .tg-occupied { background:#d84c4c; cursor:not-allowed; }
        .tg-selected { background:#2878e5; }
        .tg-female { outline:3px solid #e879c6; outline-offset:2px; }
        .tg-legend { display:flex; gap:15px; flex-wrap:wrap; font-size:13px; }
        .tg-legend span { display:flex; align-items:center; gap:6px; }
        .tg-dot { width:13px; height:13px; border-radius:4px; display:inline-block; }
        .tg-passenger { border:1px solid #e0e5ed; border-radius:12px;
          padding:15px; margin:12px 0; display:grid; gap:10px;
          grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); }
        .tg-passenger input,.tg-passenger select {
          width:100%; padding:10px; border:1px solid #ccd4e0;
          border-radius:7px; box-sizing:border-box; }
        .tg-confirm { padding:13px 22px; background:#2168cf; color:white;
          border:0; border-radius:8px; cursor:pointer; font-weight:700; }
        .tg-confirm:disabled { opacity:.5; cursor:not-allowed; }
        .tg-message { padding:12px; background:#eef4ff; border-radius:8px;
          margin:12px 0; overflow-wrap:anywhere; }
        @media(max-width:500px) {
          .tg-seat-container { padding:12px; }
          .tg-seat { width:38px; height:38px; font-size:11px; }
          .tg-seat-grid { gap:6px; }
        }
      `}</style>

      <h2>{settings.label}</h2>
      <p>Select your seats and enter passenger details.</p>

      <div className="tg-legend">
        <span><i className="tg-dot tg-available"/> Available</span>
        <span><i className="tg-dot tg-occupied"/> Occupied</span>
        <span><i className="tg-dot tg-selected"/> Selected</span>
        <span><i className="tg-dot" style={{background:"#20a56b",outline:"2px solid #e879c6"}}/> Female-reserved</span>
      </div>

      <div className="tg-seat-grid"
        style={{gridTemplateColumns:`repeat(${settings.columns}, 48px)`}}>
        {seats.map(seat => {
          const isSelected = selected.includes(seat.number);

          return (
            <button
              key={seat.number}
              title={`${seat.number} - ${seat.status}${seat.female_only ? " - Female reserved" : ""}`}
              className={`tg-seat ${
                isSelected ? "tg-selected" :
                seat.status === "occupied" ? "tg-occupied" : "tg-available"
              } ${seat.female_only ? "tg-female" : ""}`}
              onClick={() => toggleSeat(seat)}
              disabled={seat.status === "occupied"}
            >
              {seat.number}
            </button>
          );
        })}
      </div>

      <h3>Passenger details ({passengers.length})</h3>

      {passengers.map((p, index) => (
        <div className="tg-passenger" key={p.seat}>
          <strong>Seat {p.seat}</strong>

          <input
            placeholder="Passenger name"
            value={p.name}
            onChange={e => updatePassenger(index, "name", e.target.value)}
          />

          <input
            type="number"
            min="1"
            max="120"
            placeholder="Age"
            value={p.age}
            onChange={e => updatePassenger(index, "age", Number(e.target.value))}
          />

          <select
            value={p.gender}
            onChange={e => updatePassenger(index, "gender", e.target.value)}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          <strong>{Number(p.age) < 12 ? "Child" : "Adult"}</strong>
        </div>
      ))}

      <hr />

      <h3>Booking summary</h3>
      <p>Selected seats: {selected.join(", ") || "None"}</p>
      <p>Adults: {passengers.filter(p => Number(p.age) >= 12).length}</p>
      <p>Children: {passengers.filter(p => Number(p.age) < 12).length}</p>
      <h2>Total: ₹{total.toFixed(2)}</h2>

      <button
        className="tg-confirm"
        onClick={confirmBooking}
        disabled={submitting || !selected.length}
      >
        {submitting ? "Processing..." : "Confirm Demo Booking"}
      </button>

      {message && <div className="tg-message">{message}</div>}
    </div>
  );
}
'@

Set-Content -Path "frontend/src/components/booking/SeatBooking.jsx" -Value $frontend -Encoding utf8

# ---------------------------------------
# FILE 2: Flask Seat API
# ---------------------------------------

$backend = @'
from flask import Blueprint, request, jsonify
from threading import Lock
from uuid import uuid4

seats_bp = Blueprint("seats", __name__, url_prefix="/api/seats")

seat_lock = Lock()
inventory = {}

LAYOUTS = {
    "flight": {"rows": 8, "columns": 6},
    "bus": {"rows": 10, "columns": 3},
    "train": {"rows": 10, "columns": 4}
}

def create_inventory(travel_type, travel_id):
    layout = LAYOUTS[travel_type]
    result = []

    for row in range(1, layout["rows"] + 1):
        for col in range(1, layout["columns"] + 1):
            if travel_type == "flight":
                letters = "ABCDEF"
                number = f"{row}{letters[col - 1]}"
            elif travel_type == "bus":
                number = f"{row}-{col}"
            else:
                number = f"{row}-{col}"

            # Deterministic demo occupied seats
            occupied = (row * col) % 7 == 0

            # A few bus seats are female-reserved
            female_only = (
                travel_type == "bus" and
                col == 1 and row in (2, 5, 8)
            )

            result.append({
                "number": number,
                "status": "occupied" if occupied else "available",
                "female_only": female_only
            })

    return result


def get_inventory(travel_type, travel_id):
    key = (travel_type, travel_id)

    if key not in inventory:
        inventory[key] = create_inventory(travel_type, travel_id)

    return inventory[key]


@seats_bp.get("/<travel_type>/<travel_id>")
def get_seats(travel_type, travel_id):
    if travel_type not in LAYOUTS:
        return jsonify({"message": "Invalid travel type"}), 400

    with seat_lock:
        seats = get_inventory(travel_type, travel_id)
        return jsonify({
            "travel_type": travel_type,
            "travel_id": travel_id,
            "seats": seats
        })


@seats_bp.post("/book")
def book_seats():
    data = request.get_json(silent=True) or {}

    travel_type = data.get("travel_type")
    travel_id = data.get("travel_id")
    selected = data.get("seats", [])
    passengers = data.get("passengers", [])

    if travel_type not in LAYOUTS:
        return jsonify({"message": "Invalid travel type"}), 400

    if not travel_id or not isinstance(selected, list) or not selected:
        return jsonify({"message": "Select at least one seat"}), 400

    if len(selected) != len(set(selected)):
        return jsonify({"message": "Duplicate seat selection"}), 400

    if len(selected) != len(passengers):
        return jsonify({"message": "One passenger is required per seat"}), 400

    for passenger in passengers:
        name = str(passenger.get("name", "")).strip()
        gender = passenger.get("gender")
        age = passenger.get("age")

        if not name or gender not in ("male", "female", "other"):
            return jsonify({"message": "Invalid passenger details"}), 400

        try:
            age = int(age)
        except (TypeError, ValueError):
            return jsonify({"message": "Invalid passenger age"}), 400

        if age < 1 or age > 120:
            return jsonify({"message": "Passenger age must be 1-120"}), 400

    with seat_lock:
        seats = get_inventory(travel_type, travel_id)
        seat_map = {seat["number"]: seat for seat in seats}

        for seat_number, passenger in zip(selected, passengers):
            seat = seat_map.get(seat_number)

            if not seat:
                return jsonify({"message": f"Invalid seat: {seat_number}"}), 400

            if seat["status"] != "available":
                return jsonify({"message": f"Seat {seat_number} is occupied"}), 409

            if seat["female_only"] and passenger["gender"] != "female":
                return jsonify({
                    "message": f"Seat {seat_number} is reserved for female passengers"
                }), 400

        for seat_number in selected:
            seat_map[seat_number]["status"] = "occupied"

        return jsonify({
            "success": True,
            "booking_id": "TG-" + uuid4().hex[:8].upper(),
            "message": "Demo seats booked successfully",
            "booked_seats": selected
        }), 201
'@

Set-Content -Path "backend/routes/seats.py" -Value $backend -Encoding utf8

Write-Host ""
Write-Host "TravelGo seat module files created successfully!" -ForegroundColor Green
Write-Host "1. frontend/src/components/booking/SeatBooking.jsx"
Write-Host "2. backend/routes/seats.py"
Write-Host ""
Write-Host "Next: register the Flask blueprint and connect the React component."
