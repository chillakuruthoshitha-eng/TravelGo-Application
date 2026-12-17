# TravelGo – All-in-One Travel Booking Platform

TravelGo is a React + Vite frontend with a Flask REST API backend.

## Stack
- Frontend: React, Vite, React Router, HTML, CSS, JavaScript
- Backend: Python, Flask REST API
- Local demo storage: in-memory data (default)
- Optional AWS: EC2 hosting, DynamoDB persistence, SNS notifications, IAM instance role

## Run locally
Backend:
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```
Backend: http://localhost:5000
Health check: http://localhost:5000/api/health

Frontend (new terminal):
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

Demo account: `demo@travelgo.test` / `TravelGo123!`

## AWS integration
AWS integration is optional and does not require changing the React UI or existing API routes. See [`aws/README.md`](aws/README.md) for DynamoDB table setup, SNS topic setup, EC2 IAM role, and deployment guidance.

To enable DynamoDB persistence, configure `AWS_REGION` and `AWS_DYNAMODB_TABLE` in the backend environment. To enable booking notifications, also configure `AWS_SNS_TOPIC_ARN`. Without these settings, the original in-memory local demo mode is used.

## Existing API endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/flights`, `/api/buses`, `/api/trains`, `/api/hotels`
- `GET /api/buses/:id/seats`, `GET /api/trains/:id/berths`
- `GET /api/hotels/:id`
- `POST /api/bookings`
- `GET /api/bookings/my`
- `GET /api/bookings/:id`
- `PATCH /api/bookings/:id/cancel`

## Demo limitations
Payment and travel inventory are simulated. Tokens and seat inventory remain in memory. The project uses demo authentication and is not production-ready without additional security hardening and real travel/payment provider integrations.
