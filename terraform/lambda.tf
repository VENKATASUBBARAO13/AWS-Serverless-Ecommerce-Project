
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
