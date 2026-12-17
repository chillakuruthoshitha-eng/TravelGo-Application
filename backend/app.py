import os
from flask import Flask, jsonify
from flask_cors import CORS
from routes.auth import auth_bp
from routes.travel import travel_bp
from routes.bookings import bookings_bp
from routes.seats import seats_bp

app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False
frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
CORS(app, resources={r"/api/*": {"origins": [frontend_origin, "http://localhost:5173"]}})

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(travel_bp, url_prefix="/api")
app.register_blueprint(bookings_bp, url_prefix="/api/bookings")
app.register_blueprint(seats_bp)

@app.get("/api/health")
def health():
    return jsonify({"success": True, "message": "TravelGo API is running"})

@app.errorhandler(404)
def not_found(_error):
    return jsonify({"success": False, "message": "Resource not found"}), 404

@app.errorhandler(500)
def server_error(_error):
    return jsonify({"success": False, "message": "Internal server error"}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
