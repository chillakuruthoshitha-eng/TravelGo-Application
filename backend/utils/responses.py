from flask import jsonify

def error(message, status=400):
    return jsonify({"success": False, "message": message}), status
