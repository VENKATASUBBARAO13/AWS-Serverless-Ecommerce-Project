output "products_table_name" {
  value = module.dynamodb.products_table_name
}

output "cart_table_name" {
  value = module.dynamodb.cart_table_name
}

# API Gateway endpoint

output "api_gateway_url" {
  description = "CloudCart HTTP API endpoint"
  value       = aws_apigatewayv2_api.main.api_endpoint
}
