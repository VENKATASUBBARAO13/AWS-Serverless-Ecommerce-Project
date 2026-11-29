# API Gateway HTTP API

resource "aws_apigatewayv2_api" "main" {
  name          = "${var.project_name}-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = ["*"]
    allow_methods = ["GET", "POST", "DELETE", "OPTIONS"]
    allow_headers = ["content-type"]
  }
}

# Lambda microservices

locals {
  api_functions = {
    products = aws_lambda_function.products
    cart     = aws_lambda_function.cart
    orders   = aws_lambda_function.orders
  }

  api_routes = {
    "GET /products" = "products"
    "GET /cart"     = "cart"
    "POST /cart"    = "cart"
    "DELETE /cart"  = "cart"
    "POST /orders"  = "orders"
    "GET /orders"   = "orders"
  }
}

# Lambda integrations

resource "aws_apigatewayv2_integration" "lambda" {
  for_each = local.api_functions

  api_id                 = aws_apigatewayv2_api.main.id
  integration_type       = "AWS_PROXY"
  integration_uri        = each.value.invoke_arn
  integration_method     = "POST"
  payload_format_version = "2.0"
}

# API routes

resource "aws_apigatewayv2_route" "main" {
  for_each = local.api_routes

  api_id    = aws_apigatewayv2_api.main.id
  route_key = each.key
  target    = "integrations/${aws_apigatewayv2_integration.lambda[each.value].id}"
}

# Default stage

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.main.id
  name        = "$default"
  auto_deploy = true
}

# Allow API Gateway to invoke Lambda

resource "aws_lambda_permission" "api_gateway" {
  for_each = local.api_functions

  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = each.value.function_name
  principal     = "apigateway.amazonaws.com"

  source_arn = "${aws_apigatewayv2_api.main.execution_arn}/*/*/${each.key}"
}
