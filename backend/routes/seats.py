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
