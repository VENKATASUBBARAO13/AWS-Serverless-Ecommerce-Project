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


# Frontend S3 bucket
output "frontend_bucket_name" {
  description = "S3 bucket hosting CloudCart frontend"
  value       = aws_s3_bucket.frontend.id
}

# CloudFront distribution ID
output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = aws_cloudfront_distribution.frontend.id
}

# CloudFront website URL
output "frontend_url" {
  description = "CloudCart frontend HTTPS URL"
  value       = "https://${aws_cloudfront_distribution.frontend.domain_name}"
}
