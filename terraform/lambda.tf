
# Package the Products Lambda source code

data "archive_file" "products" {
  type        = "zip"
  source_file = "${path.module}/../services/products/lambda_function.py"
  output_path = "${path.module}/products.zip"
}

# Products Lambda function

resource "aws_lambda_function" "products" {
  function_name = "${var.project_name}-products"
  role          = aws_iam_role.lambda["products"].arn

  runtime = "python3.12"
  handler = "lambda_function.lambda_handler"

  filename         = data.archive_file.products.output_path
  source_code_hash = data.archive_file.products.output_base64sha256

  memory_size = 128
  timeout     = 30

  environment {
    variables = {
      PRODUCTS_TABLE = module.dynamodb.products_table_name
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.lambda_basic,
    aws_iam_role_policy.products_dynamodb
  ]
}

# Package the Cart Lambda source code

data "archive_file" "cart" {
  type        = "zip"
  source_file = "${path.module}/../services/cart/lambda_function.py"
  output_path = "${path.module}/cart.zip"
}

# Cart Lambda function

resource "aws_lambda_function" "cart" {
  function_name = "${var.project_name}-cart"
  role          = aws_iam_role.lambda["cart"].arn

  runtime = "python3.12"
  handler = "lambda_function.lambda_handler"

  filename         = data.archive_file.cart.output_path
  source_code_hash = data.archive_file.cart.output_base64sha256

  memory_size = 128
  timeout     = 30

  environment {
    variables = {
      CART_TABLE = module.dynamodb.cart_table_name
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.lambda_basic,
    aws_iam_role_policy.cart_dynamodb
  ]
}

# Package the Orders Lambda source code

data "archive_file" "orders" {
  type        = "zip"
  source_file = "${path.module}/../services/orders/lambda_function.py"
  output_path = "${path.module}/orders.zip"
}

# Orders Lambda function

resource "aws_lambda_function" "orders" {
  function_name = "${var.project_name}-orders"
  role          = aws_iam_role.lambda["orders"].arn

  runtime = "python3.12"
  handler = "lambda_function.lambda_handler"

  filename         = data.archive_file.orders.output_path
  source_code_hash = data.archive_file.orders.output_base64sha256

  memory_size = 128
  timeout     = 30

  environment {
    variables = {
      ORDERS_TABLE = module.dynamodb.orders_table_name
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.lambda_basic,
    aws_iam_role_policy.orders_dynamodb
  ]
}
