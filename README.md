# CloudCart — AWS Serverless E-Commerce Application

![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazonwebservices&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=for-the-badge&logo=terraform&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![AWS WAF](https://img.shields.io/badge/AWS_WAF-DD344C?style=for-the-badge)

A responsive, cloud-native e-commerce application built with AWS serverless services, Terraform Infrastructure as Code (IaC), and GitHub Actions CI/CD. CloudCart demonstrates infrastructure provisioning, serverless API development, automated deployment, secure content delivery and web application security.

[Live application](https://d1l0q6uof2kow.cloudfront.net) · [Source code](https://github.com/VENKATASUBBARAO13/AWS-Serverless-Ecommerce-Project)

> Deployed in a temporary Pluralsight AWS sandbox. The live URL may become unavailable when the sandbox expires.

## Features

- Responsive storefront with 50 demonstration products across six categories
- Product and brand search, category filtering and sorting
- Animated promotional banners, loading indicators and toast notifications
- Shopping cart with quantity management and persistent browser sessions
- Order placement and order status tracking
- Serverless backend with DynamoDB persistence
- Private S3 hosting with CloudFront Origin Access Control and HTTPS
- Automated infrastructure provisioning, catalog seeding and frontend deployment
- AWS WAF integration with 19 configured rules and traffic monitoring

## Architecture

```mermaid
flowchart TD
    U[Users / Browser] -->|HTTPS| WAF[AWS WAF - Global Web ACL]
    WAF --> CF[Amazon CloudFront]
    CF -->|Origin Access Control| S3[Private Amazon S3 - Frontend]
    U -->|Direct HTTPS API requests| API[Amazon API Gateway - HTTP API]
    API --> LP[Lambda - Products]
    API --> LC[Lambda - Cart]
    API --> LO[Lambda - Orders]
    LP --> DP[(DynamoDB - Products)]
    LC --> DC[(DynamoDB - Cart)]
    LO --> DO[(DynamoDB - Orders)]
    LP -.-> CW[Amazon CloudWatch]
    LC -.-> CW
    LO -.-> CW
    WAF -.-> CW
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
    GA -->|Seed catalog| DP
    GA -->|Sync frontend| S3
    GA -->|Cache invalidation| CF
    CON[AWS Management Console] -.->|Manual configuration| WAF
```

WAF inspects requests sent to CloudFront. The browser calls API Gateway directly; these API requests do not pass through the CloudFront Web ACL.

## Technology Stack

### AWS Cloud Services

![S3](https://img.shields.io/badge/Amazon_S3-569A31?style=for-the-badge&logo=amazons3&logoColor=white)
![CloudFront](https://img.shields.io/badge/Amazon_CloudFront-8C4FFF?style=for-the-badge)
![API Gateway](https://img.shields.io/badge/API_Gateway-FF4F8B?style=for-the-badge&logo=amazonapigateway&logoColor=white)
![Lambda](https://img.shields.io/badge/AWS_Lambda-FF9900?style=for-the-badge&logo=awslambda&logoColor=white)
![DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=for-the-badge&logo=amazondynamodb&logoColor=white)
![IAM](https://img.shields.io/badge/AWS_IAM-DD344C?style=for-the-badge)
![CloudWatch](https://img.shields.io/badge/CloudWatch-FF4F8B?style=for-the-badge&logo=amazoncloudwatch&logoColor=white)
![WAF](https://img.shields.io/badge/AWS_WAF-DD344C?style=for-the-badge)

| Service | Implementation |
|---|---|
| Amazon S3 | Private static frontend storage |
| Amazon CloudFront | Global content delivery, caching and HTTPS |
| Amazon API Gateway | HTTP API routing and Lambda integration |
| AWS Lambda | Product, cart and order backend functions |
| Amazon DynamoDB | NoSQL storage for products, carts and orders |
| AWS IAM | Service roles and access permissions |
| Amazon CloudWatch | Lambda execution logs and monitoring |
| AWS WAF | CloudFront request inspection and web security rules |

### Infrastructure and DevOps

![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=for-the-badge&logo=terraform&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![AWS CLI](https://img.shields.io/badge/AWS_CLI-232F3E?style=for-the-badge)
![YAML](https://img.shields.io/badge/YAML-CB171E?style=for-the-badge&logo=yaml&logoColor=white)
![HCL](https://img.shields.io/badge/HCL-844FBA?style=for-the-badge)

| Technology | Implementation |
|---|---|
| Terraform / HCL | Infrastructure provisioning and configuration |
| GitHub Actions / YAML | Automated deployment workflows |
| Git and GitHub | Version control and source code management |
| AWS CLI | S3 synchronization and CloudFront invalidation |

### Application Development

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Boto3](https://img.shields.io/badge/Boto3-FF9900?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JSON](https://img.shields.io/badge/JSON-000000?style=for-the-badge&logo=json&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge)

| Technology | Implementation |
|---|---|
| Python | Backend functions and catalog seeding |
| Boto3 | Python SDK for AWS integration |
| JavaScript | Storefront logic and API integration |
| HTML5 | Frontend structure |
| CSS3 | Responsive styling and animations |
| JSON | API payloads and responses |
| Lucide Icons | User interface icons |
| Browser LocalStorage | Shopping session identification |

### Development Environment

Pluralsight AWS Cloud Sandbox, AWS Management Console, GitHub web interface and AWS Region `us-east-1` (N. Virginia).

## Application Workflow

1. Users open the storefront through CloudFront, where WAF inspects incoming requests.
2. CloudFront retrieves static assets from the private S3 origin using OAC.
3. Frontend JavaScript sends HTTP requests directly to API Gateway.
4. API Gateway invokes the relevant Lambda function.
5. Lambda reads or writes DynamoDB data and returns an API response.
6. The storefront updates the catalog, cart or order details.

## Product Catalog

| Category | Products |
|---|---:|
| Smartphones | 10 |
| Laptops | 8 |
| Electronics | 10 |
| Fashion | 8 |
| Home Appliances | 8 |
| Smartwatches | 6 |
| **Total** | **50** |

Product records include ID, name, brand, category, price, original price, stock, demonstration rating and image path. Category icons serve as visual placeholders. Prices and ratings are demonstration data.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/products` | Retrieve product catalog |
| GET | `/cart?session_id={id}` | Retrieve shopping cart |
| POST | `/cart` | Add or update cart item |
| DELETE | `/cart` | Remove cart item |
| POST | `/orders` | Create order |
| GET | `/orders?order_id={id}` | Retrieve order details |

### Add or update cart item

```json
{
  "session_id": "example-session-id",
  "product_id": "P001",
  "quantity": 2
}
```

### Place an order

```json
{
  "session_id": "example-session-id",
  "items": [
    { "product_id": "P001", "quantity": 1 },
    { "product_id": "P011", "quantity": 1 }
  ]
}
```

## Database Design

| DynamoDB table | Purpose |
|---|---|
| `cloudcart-products` | Product catalog and inventory information |
| `cloudcart-cart` | Session-based cart items |
| `cloudcart-orders` | Order details and status |

## Infrastructure as Code

Terraform provisions Lambda functions, API Gateway HTTP API routes and integrations, DynamoDB tables, IAM roles and permissions, the private S3 bucket, CloudFront distribution, Origin Access Control and infrastructure outputs.

AWS WAF was configured separately through the AWS console. Its association is not yet reconciled with Terraform.

## CI/CD Pipelines

### Infrastructure deployment

```mermaid
flowchart LR
    A[GitHub Actions] --> B[Terraform Init]
    B --> C[Terraform Validate]
    C --> D[Terraform Plan]
    D --> E[Terraform Apply]
    E --> F[AWS Infrastructure]
```

### Product catalog seeding

The Seed Product Catalog workflow checks out the repository, sets up Python, installs Boto3, configures AWS credentials, executes `scripts/seed_products.py` and verifies the DynamoDB product count.

### Frontend deployment

```mermaid
flowchart LR
    A[Frontend Changes] --> B[Main Branch]
    B --> C[GitHub Actions]
    C --> D[Configure AWS Credentials]
    D --> E[Sync Files to S3]
    E --> F[CloudFront Cache Invalidation]
    F --> G[Updated Website]
```

The frontend workflow supports automatic deployment on frontend changes to the main branch and manual execution.

## Step-by-Step Deployment

These instructions describe a fresh sandbox deployment. Do not rerun Terraform Apply against the existing WAF-enabled distribution until the manual association has been reconciled.

### Step 1 — Clone the repository

```bash
git clone https://github.com/VENKATASUBBARAO13/AWS-Serverless-Ecommerce-Project.git
cd AWS-Serverless-Ecommerce-Project
```

Alternatively, edit files and run workflows directly through GitHub.

### Step 2 — Configure AWS credentials

Start the AWS sandbox and navigate to GitHub **Settings → Secrets and variables → Actions**. Add the following repository secrets:

| Secret | Purpose |
|---|---|
| `AWS_ACCESS_KEY_ID` | Temporary AWS access key |
| `AWS_SECRET_ACCESS_KEY` | Temporary AWS secret key |
| `AWS_SESSION_TOKEN` | Temporary AWS session token |

Use region `us-east-1`. Refresh expired sandbox credentials before running workflows. Never commit credentials.

### Step 3 — Deploy infrastructure

Open GitHub Actions and execute the Terraform deployment workflow. Verify initialization, validation, plan and apply. Record the API Gateway URL, frontend bucket name, CloudFront distribution ID, frontend URL and DynamoDB table names from the outputs.

### Step 4 — Seed the product catalog

Verify that `scripts/seed_products.py` references the correct region and products table. Open **Actions → Seed Product Catalog → Run workflow**. The workflow executes:

```bash
python scripts/seed_products.py
```

Verify that the products table contains 50 items and that `GET /products` returns the catalog.

### Step 5 — Configure frontend integration

Update the API Gateway endpoint in `frontend/app.js`:

```javascript
const API_URL = "YOUR_API_GATEWAY_URL";
```

Replace the existing S3 bucket name and CloudFront distribution ID in `.github/workflows/frontend-deploy.yml` with the outputs from your deployment. Commit the configuration changes.

### Step 6 — Deploy frontend

Open **Actions → Frontend Deploy → Run workflow**. Verify successful S3 synchronization and CloudFront invalidation. Open the generated CloudFront URL after deployment completes.

### Step 7 — Test application functionality

Verify the catalog, search, category filtering, sorting, cart operations, checkout and order tracking. Confirm order persistence in DynamoDB and inspect Lambda logs in CloudWatch.

### Step 8 — Configure AWS WAF

1. Open AWS WAF & Shield in the AWS Management Console.
2. Select **Protection packs (web ACLs) → Create protection pack (web ACL)**.
3. Choose **E-commerce & transaction platforms** as the app category and **Web** as the app focus.
4. Under Add resources, choose **Add CloudFront or Amplify resources** and select the CloudCart distribution.
5. Select **Recommended rules for you**, as used in this project. Review costs and rule actions before creating it; premium managed groups may incur additional charges.
6. Set the name to `cloudcart-waf` and leave request body inspection at the default 16 KB.
7. Create the protection pack and verify the CloudFront association under Manage resources.
8. Review managed rules and rate-based rules. The rate-based rules in this deployment use Count mode.
9. Retest the website and verify traffic metrics in the WAF dashboard.

For a repeatable production deployment, manage the Web ACL and CloudFront association in Terraform instead of relying on manual configuration. Reconcile existing resources before applying changes.

## AWS WAF Integration

| Setting | Implemented configuration |
|---|---|
| Web ACL | `cloudcart-waf` |
| Scope | Global (CloudFront) |
| Protection package | AWS Recommended Rules |
| Configured rules | 19 |
| Associated resource | CloudCart CloudFront distribution |
| Body inspection limit | 16 KB |
| Configuration method | AWS Management Console |

### Configured protections

| Protection | Observed configuration |
|---|---|
| Layer 7 anti-DDoS managed rules | Configured |
| IPv4 allowlist | Configured |
| IPv6 allowlist | Configured |
| IPv4 blocklist | Configured |
| IPv6 blocklist | Configured |
| Geographic restriction | Configured |
| Global rate-based rule | Count |
| GET rate-based rule | Count |
| POST rate-based rule | Count |
| Body size restriction | Count |
| Amazon IP reputation list | Configured |
| Managed IP DDoS rate limit | Count |
| Anonymous IP list | Configured |
| Common rule set | Configured |
| Known bad inputs | Configured |
| PHP rule set | Configured |
| SQL injection rule set | Configured |
| Admin protection rule set | Configured |
| Bot Control rule set | Configured |

Count mode records matching requests without blocking them. Individual managed rule actions were not independently verified. Bot Control and advanced anti-DDoS features may incur additional charges.

### Traffic monitoring results

The WAF dashboard displayed the following results during the validation window (last 3 hours):

| Metric | Observed result |
|---|---:|
| Total requests | 101 |
| Allowed requests | 101 |
| Blocked requests | 0 |
| CAPTCHA requests | 0 |
| Challenged requests | 0 |
| Monetized requests | 0 |

The dashboard confirms that CloudFront requests were inspected and allowed during normal application testing. Malicious request blocking was not independently tested.

## Security Considerations

- Private S3 bucket and CloudFront Origin Access Control
- HTTPS content delivery
- IAM-based service permissions
- Temporary AWS credentials stored in GitHub Actions secrets
- No AWS access credentials embedded in frontend code
- AWS WAF managed security rules and request monitoring
- CloudWatch logs for backend troubleshooting

This is an educational application, not a production-ready commerce platform. Direct API Gateway HTTP API requests are outside the CloudFront Web ACL. Browser session identifiers are not authentication. Production deployment requires authentication, authorization, API protection, payment security and additional testing. Terraform reconciliation is required before further infrastructure deployments against the existing distribution.

## Testing and Validation

| Test | Result |
|---|---|
| Terraform infrastructure deployment | Passed |
| DynamoDB catalog seeding (50 products) | Passed |
| Product retrieval | Passed |
| Product search and filtering | Passed |
| Cart retrieval, addition and removal | Passed |
| Order creation and retrieval | Passed |
| S3 frontend deployment | Passed |
| CloudFront content delivery | Passed |
| Redesigned frontend integration | Passed |
| WAF creation and CloudFront association | Verified |
| Website functionality after WAF association | Passed |
| WAF traffic monitoring | Verified — 101 allowed requests |
| Malicious request blocking | Not independently tested |
| Terraform reconciliation for WAF | Pending |

## Project Screenshots

Application and AWS infrastructure screenshots will be added here.

<!-- Suggested screenshots: storefront, cart, order tracking, GitHub Actions, DynamoDB, API Gateway, Lambda, S3, CloudFront, WAF rules and WAF traffic monitoring. Add relative image links after uploading the actual files. -->

## Key Learnings

- Designing and deploying AWS serverless architectures
- Provisioning infrastructure with Terraform
- Developing and integrating HTTP APIs and Lambda functions
- Working with DynamoDB NoSQL data storage
- Automating deployments and catalog seeding with GitHub Actions
- Managing IAM permissions and temporary AWS credentials
- Hosting private static content through S3 and CloudFront
- Configuring AWS WAF and reviewing request metrics
- Understanding infrastructure drift from manual console changes
- Troubleshooting cloud infrastructure and application deployments

## Future Enhancements

Potential extensions, not implemented in the current project:

- Amazon Cognito authentication and user-specific order history
- Product image integration and secure payment processing
- API protection and automated security testing
- Environment-specific deployment configuration
- Terraform-managed WAF configuration

## Author

**Ventrapragada Venkata Subbarao**

Aspiring Cloud Engineer | AWS | DevOps | Terraform | CI/CD

- [GitHub](https://github.com/VENKATASUBBARAO13)
- [Portfolio](https://venkata-subbarao-portfolio.vercel.app/)

---

Built as a hands-on Cloud Computing and DevOps project demonstrating serverless application development, Infrastructure as Code, automated cloud deployments and web application security.
