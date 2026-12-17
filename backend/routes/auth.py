from flask import Blueprint, request, jsonify
from data.store import users, tokens, new_id
from utils.responses import error
from aws_services import save_user

auth_bp = Blueprint("auth", __name__)

def public_user(user):
    return {k: user[k] for k in ("id", "name", "email")}

@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    name, email, password = (data.get("name") or "").strip(), (data.get("email") or "").strip().lower(), data.get("password") or ""
    if not name or not email or len(password) < 8:
        return error("Name, valid email and password (at least 8 characters) are required.")
    if email in users:
        return error("An account with this email already exists.", 409)
    user = {"id": new_id("u"), "name": name, "email": email, "password": password}
    users[email] = user
    save_user(user)
    token = new_id("demo-token")
    tokens[token] = user["id"]
    return jsonify({"success": True, "token": token, "user": public_user(user)}), 201

@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email, password = (data.get("email") or "").strip().lower(), data.get("password") or ""
    user = users.get(email)
    if not user or user["password"] != password:
        return error("Invalid email or password.", 401)
    token = new_id("demo-token")
    tokens[token] = user["id"]
    return jsonify({"success": True, "token": token, "user": public_user(user)})

@auth_bp.get("/me")
def me():
    token = (request.headers.get("Authorization") or "").replace("Bearer ", "")
    user_id = tokens.get(token)
    user = next((u for u in users.values() if u["id"] == user_id), None)
    if not user:
        return error("Authentication required.", 401)
    return jsonify({"success": True, "user": public_user(user)})
