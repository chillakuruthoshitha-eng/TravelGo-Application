from flask import Blueprint, request, jsonify
from data.store import flights, buses, trains, hotels
from utils.responses import error

travel_bp = Blueprint("travel", __name__)

def filter_routes(items):
    source = (request.args.get("from") or "").strip().lower()
    destination = (request.args.get("to") or "").strip().lower()
    results = items
    if source:
        results = [x for x in results if source in x.get("from", "").lower()]
    if destination:
        results = [x for x in results if destination in x.get("to", "").lower()]
    return results

@travel_bp.get("/flights")
def get_flights():
    return jsonify({"success": True, "results": filter_routes(flights)})

@travel_bp.get("/buses")
def get_buses():
    return jsonify({"success": True, "results": filter_routes(buses)})

@travel_bp.get("/trains")
def get_trains():
    return jsonify({"success": True, "results": filter_routes(trains)})

@travel_bp.get("/hotels")
def get_hotels():
    city = (request.args.get("city") or "").strip().lower()
    results = [h for h in hotels if city in h["city"].lower()] if city else hotels
    return jsonify({"success": True, "results": results})

@travel_bp.get("/buses/<bus_id>/seats")
def bus_seats(bus_id):
    bus = next((b for b in buses if b["id"] == bus_id), None)
    if not bus:
        return error("Bus not found.", 404)
    return jsonify({"success": True, "seats": [{"number": f"{r}{c}", "available": not (r == 2 and c in (2, 3))} for r in range(1, 6) for c in range(1, 7)]})

@travel_bp.get("/trains/<train_id>/berths")
def train_berths(train_id):
    train = next((t for t in trains if t["id"] == train_id), None)
    if not train:
        return error("Train not found.", 404)
    return jsonify({"success": True, "berths": [{"number": i, "type": ["Lower", "Middle", "Upper", "Side Lower"][i % 4], "available": i not in (3, 8, 12)} for i in range(1, 17)]})

@travel_bp.get("/hotels/<hotel_id>")
def hotel_details(hotel_id):
    hotel = next((h for h in hotels if h["id"] == hotel_id), None)
    if not hotel:
        return error("Hotel not found.", 404)
    return jsonify({"success": True, "hotel": hotel})
