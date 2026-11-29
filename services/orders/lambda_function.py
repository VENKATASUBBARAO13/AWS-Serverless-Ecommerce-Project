import json
import os
import uuid
import boto3

from decimal import Decimal
from datetime import datetime, timezone

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["ORDERS_TABLE"])


def decimal_converter(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    raise TypeError("Unsupported data type")


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(body, default=decimal_converter)
    }


def lambda_handler(event, context):

    method = (
        event.get("requestContext", {})
        .get("http", {})
        .get("method")
        or event.get("httpMethod")
    )

    params = event.get("queryStringParameters") or {}

    if method == "POST":

        try:
            body = json.loads(event.get("body") or "{}")
        except (ValueError, TypeError):
            return response(400, {"message": "Invalid JSON"})

        session_id = body.get("session_id")
        items = body.get("items")

        if not session_id or not isinstance(items, list) or not items:
            return response(400, {
                "message": "session_id and items are required"
            })

        order_id = str(uuid.uuid4())

        order = {
            "order_id": order_id,
            "session_id": session_id,
            "items": json.loads(
                json.dumps(items), parse_float=Decimal
            ),
            "status": "PENDING",
            "created_at": datetime.now(timezone.utc).isoformat()
        }

        table.put_item(Item=order)

        return response(201, {
            "message": "Order created successfully",
            "order_id": order_id
        })

    if method == "GET":

        order_id = params.get("order_id")

        if not order_id:
            return response(400, {
                "message": "order_id is required"
            })

        result = table.get_item(
            Key={"order_id": order_id}
        )

        if "Item" not in result:
            return response(404, {
                "message": "Order not found"
            })

        return response(200, result["Item"])

    return response(405, {
        "message": "Method not allowed"
    })
