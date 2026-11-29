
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


# Products microservice DynamoDB permissions

resource "aws_iam_role_policy" "products_dynamodb" {
  name = "${var.project_name}-products-dynamodb-policy"
  role = aws_iam_role.lambda["products"].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:GetItem",
        "dynamodb:Scan",
        "dynamodb:Query"
      ]
      Resource = module.dynamodb.products_table_arn
    }]
  })
}

# Cart microservice DynamoDB permissions

resource "aws_iam_role_policy" "cart_dynamodb" {
  name = "${var.project_name}-cart-dynamodb-policy"
  role = aws_iam_role.lambda["cart"].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:Query",
        "dynamodb:PutItem",
        "dynamodb:DeleteItem"
      ]
      Resource = module.dynamodb.cart_table_arn
    }]
  })
}

# Orders microservice DynamoDB permissions

resource "aws_iam_role_policy" "orders_dynamodb" {
  name = "${var.project_name}-orders-dynamodb-policy"
  role = aws_iam_role.lambda["orders"].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:PutItem",
        "dynamodb:GetItem"
      ]
      Resource = module.dynamodb.orders_table_arn
    }]
  })
}
