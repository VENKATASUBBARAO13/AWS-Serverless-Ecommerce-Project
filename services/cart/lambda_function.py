import json
import os
import boto3

from decimal import Decimal
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["CART_TABLE"])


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
        or event.get("httpMethod", "GET")
    )

    params = event.get("queryStringParameters") or {}

    try:
        body = json.loads(event.get("body") or "{}")
        if not isinstance(body, dict):
            return response(400, {"message": "Invalid body"})
    except (ValueError, TypeError):
        return response(400, {"message": "Invalid JSON"})

    session_id = params.get("session_id") or body.get("session_id")

    if not isinstance(session_id, str) or not session_id:
        return response(400, {"message": "session_id is required"})

    if method == "GET":

        result = table.query(
            KeyConditionExpression=Key("session_id").eq(session_id)
        )

        items = result.get("Items", [])

        while "LastEvaluatedKey" in result:
            result = table.query(
                KeyConditionExpression=Key("session_id").eq(session_id),
                ExclusiveStartKey=result["LastEvaluatedKey"]
            )
            items.extend(result.get("Items", []))

        return response(200, items)

    product_id = body.get("product_id") or params.get("product_id")

    if method in ("POST", "DELETE"):
        if not isinstance(product_id, str) or not product_id:
            return response(400, {"message": "product_id is required"})

    if method == "POST":

        quantity = body.get("quantity", 1)

        if type(quantity) is not int or quantity < 1:
            return response(400, {"message": "Invalid quantity"})

        table.put_item(
            Item={
                "session_id": session_id,
                "product_id": product_id,
                "quantity": quantity
            }
        )

        return response(200, {"message": "Cart updated"})

    if method == "DELETE":

        table.delete_item(
            Key={
                "session_id": session_id,
                "product_id": product_id
            }
        )

        return response(200, {"message": "Product removed from cart"})

    return response(405, {"message": "Method not allowed"})
