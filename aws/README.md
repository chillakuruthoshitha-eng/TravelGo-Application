# TravelGo AWS integration

TravelGo keeps its existing React + Vite frontend and Flask REST API. AWS support is optional:
without `AWS_DYNAMODB_TABLE`, the application continues using its original in-memory demo store.

## Services
- **EC2:** host the existing Flask API and serve the built React frontend (for example, with Nginx).
- **DynamoDB:** persist users and bookings. Existing API paths and response shapes are retained.
- **SNS:** publish a booking-created notification when `AWS_SNS_TOPIC_ARN` is configured.
- **IAM:** attach an EC2 instance role; do not put access keys in source code or `.env` on EC2.

## 1. Create the DynamoDB table

Create one table named `TravelGoData` with:
- Partition key: `pk` (String)
- Sort key: `sk` (String)

Example AWS CLI command (choose your region):
```bash
aws dynamodb create-table --table-name TravelGoData \
  --attribute-definitions AttributeName=pk,AttributeType=S AttributeName=sk,AttributeType=S \
  --key-schema AttributeName=pk,KeyType=HASH AttributeName=sk,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST --region ap-south-1
```

The adapter stores records as:
- User: `pk=USER`, `sk=<email>`
- Booking: `pk=BOOKING`, `sk=<booking id>`

## 2. Create an SNS topic

```bash
aws sns create-topic --name TravelGoBookingNotifications --region ap-south-1
```
Copy the returned TopicArn. Subscribe an email address if you want to receive notifications, then confirm the subscription from the email.

## 3. Attach an IAM role to EC2

Create an EC2 trust role and attach the policy in `iam-ec2-policy.example.json` after replacing:
- `REGION` with `ap-south-1` (or your selected region)
- `ACCOUNT_ID` with your AWS account ID
- resource names if you used different names

Attach the role to the EC2 instance using **Actions → Security → Modify IAM role**. The application uses the instance role automatically through boto3's credential provider. No access keys are needed.

## 4. Configure the Flask backend on EC2

Install Python and dependencies, copy the project, then:
```bash
cd TravelGo-main/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export AWS_REGION=ap-south-1
export AWS_DYNAMODB_TABLE=TravelGoData
export AWS_SNS_TOPIC_ARN=arn:aws:sns:ap-south-1:ACCOUNT_ID:TravelGoBookingNotifications
export FRONTEND_ORIGIN=http://YOUR_EC2_PUBLIC_DNS
gunicorn --bind 127.0.0.1:5000 app:app
```

For production, run Gunicorn as a systemd service and put Nginx in front of it. Serve the built React `frontend/dist` folder from Nginx. Configure `/api/` to proxy to `http://127.0.0.1:5000/api/`.

Build the existing frontend:
```bash
cd ../frontend
npm ci
# Set VITE_API_URL to the public API base, e.g. http://YOUR_EC2_PUBLIC_DNS/api
npm run build
```
If frontend and API share the same domain, use `VITE_API_URL=/api` and configure Nginx to proxy `/api/` to Flask.

## 5. Environment variables

Copy `backend/.env.example` values into the process environment. Do not commit secrets. `AWS_DYNAMODB_TABLE` enables persistence; if it is empty, local in-memory mode remains active. `AWS_SNS_TOPIC_ARN` enables notifications.

## Important application notes

- Existing routes and frontend API calls are preserved.
- User and booking records are stored in DynamoDB when configured. Login tokens and seat inventory remain in memory in this demo version.
- Hotel/flight/bus/train catalog data remains the existing demo data in `data/store.py`.
- SNS is best-effort: notification failure is logged and does not undo a confirmed booking.
- This project still uses demo authentication/password handling and demo payment behavior. Before public production use, add password hashing, durable token/session handling, HTTPS, rate limiting, and real provider/payment integrations.
- DynamoDB scans are used for this small demo. For a high-traffic production system, add suitable indexes and query-based access patterns.
