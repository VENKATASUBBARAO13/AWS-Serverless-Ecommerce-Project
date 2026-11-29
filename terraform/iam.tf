
# Lambda execution roles

locals {
  microservices = toset(["products", "cart", "orders"])
}

resource "aws_iam_role" "lambda" {
  for_each = local.microservices

  name = "${var.project_name}-${each.key}-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "lambda.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })

  tags = {
    Project = var.project_name
    Service = each.key
  }
}

# CloudWatch logging permissions

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  for_each = local.microservices

  role       = aws_iam_role.lambda[each.key].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}
