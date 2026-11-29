
# CloudCart — AWS Serverless E-Commerce Application

A modern, responsive e-commerce application built using AWS serverless services, Infrastructure as Code (IaC), and automated CI/CD pipelines.

CloudCart demonstrates the end-to-end implementation of a cloud-native application, from infrastructure provisioning and backend API development to frontend deployment and content delivery.

![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazonwebservices&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=for-the-badge&logo=terraform&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## Project Overview

CloudCart is a serverless e-commerce application that allows users to browse products, search and filter categories, manage their shopping cart, place orders, and track order status.

The application eliminates the need to manage traditional application servers by leveraging AWS managed services.

The infrastructure is provisioned using Terraform, while GitHub Actions automates infrastructure deployment, product catalog seeding, and frontend deployment.

## Features

- Modern and responsive e-commerce storefront
- Dynamic catalog containing 50 products
- Six product categories
- Real-time product and brand search
- Category filtering and product sorting
- Animated promotional banners
- Shopping cart with quantity management
- Persistent browser shopping sessions
- Order placement and tracking
- Loading indicators and toast notifications
- HTTPS content delivery through CloudFront
- Automated infrastructure and frontend deployment

## Architecture

```mermaid
flowchart TD
    U[Users / Web Browser]
    CF[Amazon CloudFront]
    S3[Amazon S3 - Frontend]
    API[Amazon API Gateway - HTTP API]

    LP[AWS Lambda - Products]
    LC[AWS Lambda - Cart]
    LO[AWS Lambda - Orders]

    DP[(DynamoDB - Products)]
    DC[(DynamoDB - Cart)]
    DO[(DynamoDB - Orders)]

    U -->|HTTPS| CF
    CF -->|Origin Access Control| S3
    U -->|RESTful HTTP Requests| API

    API --> LP
    API --> LC
    API --> LO

    LP --> DP
    LC --> DC
    LO --> DO

    GH[GitHub Repository] --> GA[GitHub Actions]
    GA --> TF[Terraform]
    TF -.-> API
    TF -.-> LP
    TF -.-> LC
    TF -.-> LO
    TF -.-> DP
    TF -.-> DC
    TF -.-> DO
    TF -.-> S3
    TF -.-> CF

    GA -->|Frontend Deployment| S3
    GA -->|Cache Invalidation| CF
```

## Technology Stack

### AWS Cloud Services

| Service | Purpose |
|---|---|
| Amazon S3 | Static frontend hosting |
| Amazon CloudFront | HTTPS content delivery and caching |
| Amazon API Gateway | HTTP API and backend routing |
| AWS Lambda | Serverless backend processing |
| Amazon DynamoDB | NoSQL database for products, carts and orders |
| AWS IAM | Access management and service permissions |
| Amazon CloudWatch | Lambda execution logs and troubleshooting |

### Infrastructure and DevOps

| Technology | Purpose |
|---|---|
| Terraform | Infrastructure as Code |
| GitHub | Version control and source code management |
| GitHub Actions | Automated CI/CD workflows |
| AWS CLI | AWS resource operations during deployment |
| Boto3 | Python-based AWS service integration |

### Application Development

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Responsive styling and animations |
| JavaScript | Frontend functionality and API integration |
| Python | Backend functions and product seeding |
| Lucide Icons | Modern user interface icons |

## Application Workflow

1. Users access the application through the CloudFront distribution.
2. CloudFront retrieves frontend assets from the private S3 bucket using Origin Access Control.
3. JavaScript sends HTTP requests to Amazon API Gateway.
4. API Gateway routes requests to the appropriate Lambda function.
5. Lambda functions interact with DynamoDB tables.
6. API responses are returned to the frontend.
7. Users can browse products, manage their cart, place orders, and track order status.

## Product Catalog

The application contains 50 demonstration products distributed across six categories.

| Category | Products |
|---|---:|
| Smartphones | 10 |
| Laptops | 8 |
| Electronics | 10 |
| Fashion | 8 |
| Home Appliances | 8 |
| Smartwatches | 6 |
| **Total** | **50** |

Each product contains information such as:

- Product ID
- Product name
- Brand
- Category
- Price
- Original price
- Stock quantity
- Demonstration rating
- Product image path

Category icons are currently used as visual placeholders.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | Retrieve product catalog |
| GET | `/cart?session_id={id}` | Retrieve shopping cart |
| POST | `/cart` | Add or update a cart item |
| DELETE | `/cart` | Remove a cart item |
| POST | `/orders` | Create a new order |
| GET | `/orders?order_id={id}` | Retrieve order details |

### Add Product to Cart

```json
{
  "session_id": "example-session-id",
  "product_id": "P001",
  "quantity": 2
}
```

### Place an Order

```json
{
  "session_id": "example-session-id",
  "items": [
    {
      "product_id": "P001",
      "quantity": 1
    },
    {
      "product_id": "P011",
      "quantity": 1
    }
  ]
}
```

## Database Design

Amazon DynamoDB is used to store application data.

| Table | Purpose |
|---|---|
| `cloudcart-products` | Product catalog and inventory information |
| `cloudcart-cart` | Session-based shopping cart items |
| `cloudcart-orders` | Order details and order status |

## Infrastructure as Code

Terraform is used to provision and manage the AWS infrastructure.

The infrastructure includes:

- AWS Lambda functions
- Amazon API Gateway HTTP API
- API integrations and routes
- Amazon DynamoDB tables
- IAM roles and permissions
- Amazon S3 frontend bucket
- CloudFront distribution
- CloudFront Origin Access Control
- Infrastructure outputs

This approach enables repeatable infrastructure provisioning and reduces manual configuration.

## CI/CD Pipeline

GitHub Actions automates the application deployment process.

### Infrastructure Deployment

```mermaid
flowchart LR
    A[GitHub Repository] --> B[GitHub Actions]
    B --> C[Terraform Init]
    C --> D[Terraform Validate]
    D --> E[Terraform Plan]
    E --> F[Terraform Apply]
    F --> G[AWS Infrastructure]
```

### Product Catalog Seeding

The Seed Product Catalog workflow:

1. Checks out the repository.
2. Configures the Python environment.
3. Installs Boto3.
4. Configures AWS credentials.
5. Executes the product seeding script.
6. Verifies the DynamoDB product count.

### Frontend Deployment

```mermaid
flowchart LR
    A[Frontend Changes] --> B[Main Branch]
    B --> C[GitHub Actions]
    C --> D[Configure AWS Credentials]
    D --> E[Sync Files to S3]
    E --> F[CloudFront Cache Invalidation]
    F --> G[Updated Website]
```

The frontend deployment workflow runs automatically when frontend files are updated on the main branch. It also supports manual execution.

## Deployment Instructions

### Step 1: Clone the Repository

```bash
git clone https://github.com/VENKATASUBBARAO13/AWS-Serverless-Ecommerce-Project.git

cd AWS-Serverless-Ecommerce-Project
```

### Step 2: Configure GitHub Secrets

Navigate to:

Settings → Secrets and variables → Actions

Configure the following repository secrets:

| Secret | Description |
|---|---|
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key |
| `AWS_SESSION_TOKEN` | Temporary AWS session token |

The project uses temporary AWS sandbox credentials.

AWS Region: `us-east-1`

### Step 3: Deploy AWS Infrastructure

Navigate to the GitHub Actions tab and execute the Terraform deployment workflow.

Verify that the required AWS resources have been successfully provisioned.

Record the following Terraform outputs:

- API Gateway URL
- Frontend S3 bucket name
- CloudFront distribution ID
- CloudFront frontend URL
- DynamoDB table names

### Step 4: Seed the Product Catalog

Navigate to:

Actions → Seed Product Catalog → Run workflow

The workflow executes:

```bash
python scripts/seed_products.py
```

Verify that the products table contains 50 items.

### Step 5: Configure Frontend Integration

Update the API Gateway endpoint in:

```text
frontend/app.js
```

```javascript
const API_URL = "YOUR_API_GATEWAY_URL";
```

Update the S3 bucket name and CloudFront distribution ID in:

```text
.github/workflows/frontend-deploy.yml
```

Ensure that the product seeding script and workflow reference the correct DynamoDB products table.

### Step 6: Deploy the Frontend

Navigate to:

Actions → Frontend Deploy → Run workflow

The workflow synchronizes the frontend files to Amazon S3 and creates a CloudFront cache invalidation.

### Step 7: Access the Application

Open the CloudFront URL generated by Terraform.

Verify the product catalog, search functionality, category filtering, shopping cart, checkout, and order tracking.

## Security Considerations

- Private S3 bucket with restricted public access
- CloudFront Origin Access Control
- HTTPS content delivery
- IAM-based service permissions
- AWS credentials stored in GitHub Actions secrets
- Temporary AWS session credentials
- No AWS access credentials embedded in frontend code

This project is an educational demonstration. Production deployment would require additional authentication, authorization, payment security, API protection, and comprehensive security testing.

## Testing and Validation

| Test Case | Status |
|---|---|
| Terraform infrastructure deployment | Passed |
| Product catalog retrieval | Passed |
| DynamoDB product seeding | Passed |
| Product search and filtering | Passed |
| Shopping cart operations | Passed |
| Order creation | Passed |
| Order retrieval | Passed |
| S3 frontend deployment | Passed |
| CloudFront content delivery | Passed |
| Redesigned frontend integration | Passed |

## Project Screenshots

Application screenshots and AWS infrastructure screenshots will be added here.

## Key Learnings

Through this project, I gained practical experience in:

- Designing AWS serverless architectures
- Provisioning cloud infrastructure using Terraform
- Developing and integrating serverless APIs
- Working with DynamoDB NoSQL databases
- Automating deployments using GitHub Actions
- Managing AWS IAM permissions
- Hosting static applications using S3 and CloudFront
- Integrating frontend applications with cloud backends
- Troubleshooting cloud infrastructure and application deployments

## Future Enhancements

- Amazon Cognito user authentication
- User-specific order history
- Product image integration
- Secure payment gateway integration
- Advanced monitoring and alerting
- API rate limiting and protection
- Automated application testing
- Environment-specific deployment configurations

## Live Application

[CloudCart E-Commerce Application](https://d1l0q6uof2kow.cloudfront.net)

> The application was deployed using a temporary Pluralsight AWS sandbox. The live URL may become unavailable after the sandbox expires.

## Author

**Ventrapragada Venkata Subbarao**

Aspiring Cloud Engineer | AWS | DevOps | Terraform | CI/CD

- [GitHub](https://github.com/VENKATASUBBARAO13)
- [Portfolio](https://venkata-subbarao-portfolio.vercel.app/)

---

Built as a hands-on Cloud Computing and DevOps project to demonstrate serverless application development, Infrastructure as Code, and automated cloud deployments.
