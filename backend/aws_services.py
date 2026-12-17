"""
Optional AWS adapters for TravelGo.
Local demo mode remains the default. Enable DynamoDB/SNS with environment variables.
DynamoDB table schema: partition key `pk` (String), sort key `sk` (String).
"""
import json
import os
from decimal import Decimal

_dynamodb_table = None
_sns_client = None
_aws_error = None


def aws_enabled():
    return bool(os.getenv("AWS_DYNAMODB_TABLE"))


def _clients():
    global _dynamodb_table, _sns_client, _aws_error
    if _dynamodb_table is not None:
        return
    try:
        import boto3
        region = os.getenv("AWS_REGION", "ap-south-1")
        dynamodb = boto3.resource("dynamodb", region_name=region)
        _dynamodb_table = dynamodb.Table(os.environ["AWS_DYNAMODB_TABLE"])
        topic_arn = os.getenv("AWS_SNS_TOPIC_ARN")
        _sns_client = boto3.client("sns", region_name=region) if topic_arn else None
    except Exception as exc:
        _aws_error = str(exc)
        raise RuntimeError("AWS is enabled but AWS clients could not be initialized: " + _aws_error)


def _clean(value):
    if isinstance(value, float):
        return Decimal(str(value))
    if isinstance(value, dict):
        return {str(k): _clean(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_clean(v) for v in value]
    return value


def _plain(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    if isinstance(value, dict):
        return {k: _plain(v) for k, v in value.items() if k not in ("pk", "sk")}
    if isinstance(value, list):
        return [_plain(v) for v in value]
    return value


def save_user(user):
    if not aws_enabled():
        return
    _clients()
    _dynamodb_table.put_item(Item={
        "pk": "USER", "sk": user["email"], "data": _clean(user)
    })


def load_users():
    if not aws_enabled():
        return []
    _clients()
    from boto3.dynamodb.conditions import Attr
    response = _dynamodb_table.scan(FilterExpression=Attr("pk").eq("USER"))
    items = response.get("Items", [])
    while response.get("LastEvaluatedKey"):
        response = _dynamodb_table.scan(
            FilterExpression=Attr("pk").eq("USER"),
            ExclusiveStartKey=response["LastEvaluatedKey"]
        )
        items.extend(response.get("Items", []))
    return [_plain(item["data"]) for item in items]


def save_booking(booking):
    if not aws_enabled():
        return
    _clients()
    _dynamodb_table.put_item(Item={
        "pk": "BOOKING", "sk": booking["id"], "data": _clean(booking)
    })


def load_bookings():
    if not aws_enabled():
        return []
    _clients()
    from boto3.dynamodb.conditions import Attr
    response = _dynamodb_table.scan(FilterExpression=Attr("pk").eq("BOOKING"))
    items = response.get("Items", [])
    while response.get("LastEvaluatedKey"):
        response = _dynamodb_table.scan(
            FilterExpression=Attr("pk").eq("BOOKING"),
            ExclusiveStartKey=response["LastEvaluatedKey"]
        )
        items.extend(response.get("Items", []))
    return [_plain(item["data"]) for item in items]


def send_booking_notification(booking):
    topic_arn = os.getenv("AWS_SNS_TOPIC_ARN")
    if not (aws_enabled() and topic_arn):
        return
    _clients()
    if _sns_client:
        _sns_client.publish(
            TopicArn=topic_arn,
            Subject="TravelGo booking " + booking.get("status", "update"),
            Message=json.dumps({
                "bookingId": booking.get("bookingId"),
                "category": booking.get("category"),
                "itemName": booking.get("itemName"),
                "status": booking.get("status"),
                "amount": booking.get("amount")
            }, default=str)
        )
