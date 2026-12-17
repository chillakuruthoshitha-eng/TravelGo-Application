
from datetime import datetime
from uuid import uuid4

users = {
    "demo@travelgo.test": {
        "id": "u-demo",
        "name": "Demo Traveller",
        "email": "demo@travelgo.test",
        "password": "TravelGo123!"
    }
}

tokens = {}
bookings = []

flights = [
    {"id": "fl-101", "airline": "IndiGo", "from": "Hyderabad", "to": "Bengaluru", "departure": "06:20", "arrival": "07:50", "duration": "1h 30m", "stops": "Non-stop", "price": 6499},
    {"id": "fl-102", "airline": "Air India", "from": "Hyderabad", "to": "Bengaluru", "departure": "09:15", "arrival": "11:45", "duration": "2h 30m", "stops": "Non-stop", "price": 7199},
    {"id": "fl-103", "airline": "SpiceJet", "from": "Hyderabad", "to": "Bengaluru", "departure": "12:30", "arrival": "15:10", "duration": "2h 40m", "stops": "1 stop", "price": 5999},
]

buses = [
    {"id": "bu-201", "operator": "Orange Travels", "from": "Hyderabad", "to": "Bengaluru", "departure": "21:00", "arrival": "06:00", "type": "AC Sleeper", "price": 1200, "seats": 30},
    {"id": "bu-202", "operator": "VRL Travels", "from": "Hyderabad", "to": "Bengaluru", "departure": "22:15", "arrival": "07:30", "type": "AC Seater", "price": 950, "seats": 30},
]

trains = [
    {"id": "tr-301", "name": "Vande Bharat Express", "number": "20704", "from": "Hyderabad", "to": "Chennai", "departure": "06:00", "arrival": "14:00", "duration": "8h", "class": "CC", "price": 1210},
    {"id": "tr-302", "name": "Rajdhani Express", "number": "12434", "from": "Hyderabad", "to": "Bengaluru", "departure": "18:30", "arrival": "06:45", "duration": "12h 15m", "class": "3A", "price": 1850},
]

# Hotel prices are demo prices per room per night.
# AC and Non-AC prices are maintained separately.
# Occupancy limits are demo rules for this project.

hotels = [
    {
        "id": "ho-401",
        "name": "Taj Skyline Bengaluru",
        "city": "Bengaluru",
        "rating": 4.8,
        "price": 2999,
        "description": "Premium city hotel with comfortable rooms, dining and convenient access to key attractions.",
        "amenities": ["Wi-Fi", "Pool", "Restaurant", "Air conditioning"],
        "room_options": [
            {
                "category": "Single",
                "max_adults": 1,
                "max_children": 1,
                "ac_price": 3999,
                "non_ac_price": 2999
            },
            {
                "category": "Double",
                "max_adults": 2,
                "max_children": 1,
                "ac_price": 5499,
                "non_ac_price": 4499
            },
            {
                "category": "Twin",
                "max_adults": 2,
                "max_children": 1,
                "ac_price": 5999,
                "non_ac_price": 4999
            },
            {
                "category": "Family",
                "max_adults": 4,
                "max_children": 2,
                "ac_price": 8999,
                "non_ac_price": 7499
            }
        ]
    },
    {
        "id": "ho-402",
        "name": "The Park Hyderabad",
        "city": "Hyderabad",
        "rating": 4.5,
        "price": 2499,
        "description": "Contemporary hotel stay with stylish rooms and city views.",
        "amenities": ["Wi-Fi", "Gym", "Restaurant", "Parking"],
        "room_options": [
            {
                "category": "Single",
                "max_adults": 1,
                "max_children": 1,
                "ac_price": 3499,
                "non_ac_price": 2499
            },
            {
                "category": "Double",
                "max_adults": 2,
                "max_children": 1,
                "ac_price": 4999,
                "non_ac_price": 3999
            },
            {
                "category": "Twin",
                "max_adults": 2,
                "max_children": 1,
                "ac_price": 5499,
                "non_ac_price": 4499
            },
            {
                "category": "Family",
                "max_adults": 4,
                "max_children": 2,
                "ac_price": 7999,
                "non_ac_price": 6499
            }
        ]
    },
    {
        "id": "ho-403",
        "name": "Radisson Blu Bengaluru",
        "city": "Bengaluru",
        "rating": 4.6,
        "price": 2799,
        "description": "Comfortable business and leisure stay with modern amenities.",
        "amenities": ["Wi-Fi", "Pool", "Gym", "Breakfast"],
        "room_options": [
            {
                "category": "Single",
                "max_adults": 1,
                "max_children": 1,
                "ac_price": 3799,
                "non_ac_price": 2799
            },
            {
                "category": "Double",
                "max_adults": 2,
                "max_children": 1,
                "ac_price": 5299,
                "non_ac_price": 4299
            },
            {
                "category": "Twin",
                "max_adults": 2,
                "max_children": 1,
                "ac_price": 5799,
                "non_ac_price": 4799
            },
            {
                "category": "Family",
                "max_adults": 4,
                "max_children": 2,
                "ac_price": 8499,
                "non_ac_price": 6999
            }
        ]
    }
]


def new_id(prefix):
    return f"{prefix}-{uuid4().hex[:8].upper()}"


def now_iso():
    return datetime.utcnow().isoformat() + "Z"


# Optional persistent AWS storage. Local development remains in-memory by default.
try:
    from aws_services import aws_enabled, load_users
    if aws_enabled():
        for _user in load_users():
            users[_user["email"]] = _user
except Exception as _aws_load_error:
    raise RuntimeError("TravelGo could not load users from configured DynamoDB: " + str(_aws_load_error))
