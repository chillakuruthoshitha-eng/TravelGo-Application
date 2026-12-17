
from flask import Blueprint, request, jsonify
from datetime import date

from data.store import bookings, tokens, hotels, new_id, now_iso
from utils.responses import error
from routes.seats import seat_lock, get_inventory
from aws_services import aws_enabled, load_bookings, save_booking, send_booking_notification

bookings_bp = Blueprint("bookings", __name__)

HOTEL_TAX_RATE = 0.05

# Restore saved bookings when DynamoDB is configured.
if aws_enabled():
    bookings.extend(load_bookings())


def current_user_id():
    token = (request.headers.get("Authorization") or "").replace(
        "Bearer ", ""
    )
    return tokens.get(token)


def validate_passengers(passengers):
    if not isinstance(passengers, list) or not passengers:
        return "At least one passenger is required."

    for passenger in passengers:
        if not isinstance(passenger, dict):
            return "Invalid passenger details."

        name = str(passenger.get("name", "")).strip()
        gender = passenger.get("gender")

        if not name:
            return "Passenger name is required."

        if gender not in ("male", "female", "other"):
            return "Invalid passenger gender."

        try:
            age = int(passenger.get("age"))
        except (TypeError, ValueError):
            return "Invalid passenger age."

        if age < 1 or age > 120:
            return "Passenger age must be between 1 and 120."

    return None


def get_travel_details(data):
    details = data.get("travelDetails") or {}

    if not isinstance(details, dict):
        return {}

    allowed_fields = (
        "airline",
        "operator",
        "trainName",
        "trainNumber",
        "from",
        "to",
        "departure",
        "arrival",
        "duration",
        "stops",
        "type",
    )

    return {
        field: details[field]
        for field in allowed_fields
        if details.get(field) is not None
    }


def calculate_hotel_booking(data):
    hotel_id = data.get("hotelId") or data.get("travelId")

    hotel = next(
        (item for item in hotels if item["id"] == hotel_id),
        None
    )

    if not hotel:
        return None, "Hotel not found."

    room_category = str(data.get("roomCategory", "")).strip()
    room_type = str(data.get("roomType", "")).strip().lower()

    if room_type not in ("ac", "non-ac"):
        return None, "Select a valid room type."

    room = next(
        (
            item for item in hotel.get("room_options", [])
            if item["category"].lower() == room_category.lower()
        ),
        None
    )

    if not room:
        return None, "Selected room category is unavailable."

    try:
        check_in = date.fromisoformat(str(data.get("checkIn", "")))
        check_out = date.fromisoformat(str(data.get("checkOut", "")))
    except (TypeError, ValueError):
        return None, "Enter valid check-in and check-out dates."

    if check_out <= check_in:
        return None, "Check-out must be after check-in."

    nights = (check_out - check_in).days

    try:
        rooms_count = int(data.get("rooms"))
        adults = int(data.get("adults"))
    except (TypeError, ValueError):
        return None, "Enter valid room and adult counts."

    if rooms_count < 1 or rooms_count > 10:
        return None, "Select between 1 and 10 rooms."

    if adults < 1 or adults > 40:
        return None, "Enter a valid number of adults."

    children_ages = data.get("childrenAges", [])

    if not isinstance(children_ages, list):
        return None, "Invalid children details."

    if len(children_ages) > 20:
        return None, "Too many children."

    for age in children_ages:
        try:
            child_age = int(age)
        except (TypeError, ValueError):
            return None, "Enter a valid age for every child."

        if child_age < 0 or child_age > 17:
            return None, "Child age must be between 0 and 17."

    children = len(children_ages)

    if adults > room["max_adults"] * rooms_count:
        return None, "Adult count exceeds the selected room capacity."

    if children > room["max_children"] * rooms_count:
        return None, "Children count exceeds the selected room capacity."

    guest_name = str(data.get("guestName", "")).strip()
    guest_email = str(data.get("guestEmail", "")).strip()
    guest_phone = str(data.get("guestPhone", "")).strip()

    if not guest_name:
        return None, "Primary guest name is required."

    if "@" not in guest_email or "." not in guest_email:
        return None, "Enter a valid guest email address."

    if len(guest_phone) < 10:
        return None, "Enter a valid guest phone number."

    price_key = "ac_price" if room_type == "ac" else "non_ac_price"
    price_per_night = float(room[price_key])

    subtotal = round(price_per_night * rooms_count * nights, 2)
    tax = round(subtotal * HOTEL_TAX_RATE, 2)
    total = round(subtotal + tax, 2)

    hotel_details = {
        "hotelId": hotel["id"],
        "hotelName": hotel["name"],
        "city": hotel["city"],
        "roomCategory": room["category"],
        "roomType": "AC" if room_type == "ac" else "Non-AC",
        "checkIn": check_in.isoformat(),
        "checkOut": check_out.isoformat(),
        "nights": nights,
        "rooms": rooms_count,
        "adults": adults,
        "children": children,
        "childrenAges": [int(age) for age in children_ages],
        "guestName": guest_name,
        "guestEmail": guest_email,
        "guestPhone": guest_phone,
        "pricePerNight": price_per_night,
        "fareBreakdown": {
            "roomSubtotal": subtotal,
            "taxRate": HOTEL_TAX_RATE,
            "tax": tax,
            "total": total
        }
    }

    return {
        "details": hotel_details,
        "amount": total,
        "itemName": hotel["name"]
    }, None


@bookings_bp.post("")
def create_booking():
    user_id = current_user_id()

    if not user_id:
        return error("Please log in before booking.", 401)

    data = request.get_json(silent=True) or {}

    category = data.get("category")
    item_name = data.get("itemName")
    travel_id = data.get("travelId")
    selected_seats = data.get("seats", [])
    passengers = data.get("passengers", [])

    if category not in ("flight", "bus", "train", "hotel") or not item_name:
        return error("A valid category and itemName are required.")

    if not isinstance(selected_seats, list):
        return error("Invalid seat selection.")

    if selected_seats and category not in ("flight", "bus"):
        return error("Seat selection is only available for flights and buses.")

    if selected_seats:
        if not travel_id:
            return error("Travel ID is required for seat booking.")

        if len(selected_seats) != len(set(selected_seats)):
            return error("Duplicate seat selection.")

        if not isinstance(passengers, list):
            return error("Invalid passenger details.")

        if len(selected_seats) != len(passengers):
            return error("One passenger is required for every selected seat.")

    if passengers:
        validation_error = validate_passengers(passengers)
        if validation_error:
            return error(validation_error)

    hotel_details = {}
    fare_breakdown = data.get("fareBreakdown", {})

    if category == "hotel":
        result, validation_error = calculate_hotel_booking(data)

        if validation_error:
            return error(validation_error)

        hotel_details = result["details"]
        amount = result["amount"]
        item_name = result["itemName"]
        travel_id = hotel_details["hotelId"]
        fare_breakdown = hotel_details["fareBreakdown"]

    else:
        try:
            amount = float(data.get("amount"))
            if amount <= 0:
                raise ValueError()
        except (TypeError, ValueError):
            return error("A valid positive amount is required.")

    travel_details = get_travel_details(data)

    booking = {
        "id": new_id("booking"),
        "bookingId": new_id("TG"),
        "userId": user_id,
        "category": category,
        "itemName": item_name,
        "travelId": travel_id,

        **travel_details,
        **hotel_details,

        "amount": amount,
        "seats": selected_seats,
        "passengers": passengers,
        "travelClass": data.get("travelClass"),
        "berthPreference": data.get("berthPreference"),
        "fareBreakdown": fare_breakdown,

        "status": "CONFIRMED",
        "paymentStatus": "DEMO_PAID",
        "createdAt": now_iso()
    }

    if selected_seats:
        with seat_lock:
            try:
                seats = get_inventory(category, travel_id)
            except (KeyError, TypeError):
                return error("Unable to load seat inventory.", 400)

            seat_map = {
                seat["number"]: seat
                for seat in seats
            }

            for seat_number, passenger in zip(selected_seats, passengers):
                seat = seat_map.get(seat_number)

                if not seat:
                    return error(f"Invalid seat: {seat_number}", 400)

                if seat["status"] != "available":
                    return error(
                        f"Seat {seat_number} is already occupied.",
                        409
                    )

                if (
                    seat.get("female_only")
                    and passenger["gender"] != "female"
                ):
                    return error(
                        f"Seat {seat_number} is reserved for female passengers.",
                        400
                    )

            for seat_number in selected_seats:
                seat_map[seat_number]["status"] = "occupied"

            bookings.append(booking)
    else:
        bookings.append(booking)

    save_booking(booking)
    try:
        send_booking_notification(booking)
    except Exception as notification_error:
        # Notification failure must not undo a successfully stored booking.
        print("TravelGo SNS notification failed:", notification_error)

    return jsonify({
        "success": True,
        "booking": booking,
        "notice": "Demo booking only; no real reservation or payment was made."
    }), 201


@bookings_bp.get("/my")
def my_bookings():
    user_id = current_user_id()

    if not user_id:
        return error("Please log in to view bookings.", 401)

    user_bookings = [
        booking for booking in bookings
        if booking["userId"] == user_id
    ]

    return jsonify({
        "success": True,
        "results": user_bookings
    })


@bookings_bp.get("/<booking_id>")
def get_booking(booking_id):
    user_id = current_user_id()

    if not user_id:
        return error("Authentication required.", 401)

    booking = next(
        (
            item for item in bookings
            if item["id"] == booking_id
            and item["userId"] == user_id
        ),
        None
    )

    if not booking:
        return error("Booking not found.", 404)

    return jsonify({
        "success": True,
        "booking": booking
    })


@bookings_bp.patch("/<booking_id>/cancel")
def cancel_booking(booking_id):
    user_id = current_user_id()

    if not user_id:
        return error("Authentication required.", 401)

    with seat_lock:
        booking = next(
            (
                item for item in bookings
                if item["id"] == booking_id
                and item["userId"] == user_id
            ),
            None
        )

        if not booking:
            return error("Booking not found.", 404)

        if booking["status"] == "CANCELLED":
            return error("Booking is already cancelled.", 409)

        if booking.get("seats") and booking.get("travelId"):
            inventory = get_inventory(
                booking["category"],
                booking["travelId"]
            )

            seat_map = {
                seat["number"]: seat
                for seat in inventory
            }

            for seat_number in booking["seats"]:
                if seat_number in seat_map:
                    seat_map[seat_number]["status"] = "available"

        booking["status"] = "CANCELLED"
        save_booking(booking)

    return jsonify({
        "success": True,
        "booking": booking
    })
