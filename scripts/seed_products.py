
import boto3
from decimal import Decimal
from botocore.exceptions import ClientError

dynamodb = boto3.resource("dynamodb", region_name="us-east-1")
table = dynamodb.Table("cloudcart-products")

catalog = {
    "Smartphones": [
        ("Apple iPhone 16", "Apple", 69999, 79900, "iphone-16"),
        ("Apple iPhone 15", "Apple", 57999, 69900, "iphone-15"),
        ("Samsung Galaxy S24", "Samsung", 54999, 74999, "galaxy-s24"),
        ("Samsung Galaxy S24 Ultra", "Samsung", 99999, 129999, "s24-ultra"),
        ("OnePlus 13", "OnePlus", 64999, 69999, "oneplus-13"),
        ("Google Pixel 9", "Google", 59999, 79999, "pixel-9"),
        ("Nothing Phone 2a", "Nothing", 19999, 25999, "nothing-2a"),
        ("Redmi Note 14", "Xiaomi", 16999, 20999, "redmi-note-14"),
        ("Realme GT 6", "Realme", 35999, 41999, "realme-gt-6"),
        ("Motorola Edge 50 Pro", "Motorola", 27999, 35999, "edge-50-pro")
    ],
    "Laptops": [
        ("MacBook Air M4", "Apple", 89999, 99900, "macbook-air-m4"),
        ("MacBook Pro M4", "Apple", 159999, 169900, "macbook-pro-m4"),
        ("Dell Inspiron 15", "Dell", 52999, 62999, "dell-inspiron"),
        ("HP Pavilion 15", "HP", 58999, 69999, "hp-pavilion"),
        ("Lenovo IdeaPad Slim 5", "Lenovo", 54999, 64999, "ideapad-slim"),
        ("ASUS Vivobook 15", "ASUS", 45999, 55999, "asus-vivobook"),
        ("Acer Aspire 7", "Acer", 49999, 59999, "acer-aspire"),
        ("ASUS ROG Strix G16", "ASUS", 109999, 129999, "rog-strix")
    ],
    "Electronics": [
        ("Apple AirPods Pro 2", "Apple", 19999, 24900, "airpods-pro"),
        ("Sony WH-1000XM5", "Sony", 26999, 34990, "sony-xm5"),
        ("JBL Flip 6", "JBL", 8999, 11999, "jbl-flip"),
        ("Samsung Galaxy Buds3 Pro", "Samsung", 14999, 19999, "galaxy-buds"),
        ("Logitech MX Master 3S", "Logitech", 8999, 10999, "mx-master"),
        ("Sony PlayStation 5", "Sony", 49999, 54990, "ps5"),
        ("Xbox Series X", "Microsoft", 47999, 55990, "xbox"),
        ("Apple iPad Air", "Apple", 54999, 59900, "ipad-air"),
        ("Samsung T7 SSD 1TB", "Samsung", 7999, 10999, "samsung-t7"),
        ("Canon EOS R50", "Canon", 62999, 75999, "canon-r50")
    ],
    "Fashion": [
        ("Nike Air Max 270", "Nike", 8999, 12999, "nike-air-max"),
        ("Adidas Ultraboost", "Adidas", 9999, 15999, "adidas-ultraboost"),
        ("Puma Running Shoes", "Puma", 2999, 4999, "puma-shoes"),
        ("Levis 511 Jeans", "Levis", 2499, 3999, "levis-jeans"),
        ("US Polo Casual Shirt", "US Polo", 1499, 2499, "polo-shirt"),
        ("Tommy Hilfiger Backpack", "Tommy Hilfiger", 3499, 5999, "tommy-backpack"),
        ("Ray-Ban Aviator", "Ray-Ban", 6999, 9999, "rayban"),
        ("Adidas Sports T-Shirt", "Adidas", 1299, 1999, "adidas-tshirt")
    ],
    "Home Appliances": [
        ("Samsung 55-inch 4K TV", "Samsung", 45999, 64999, "samsung-tv"),
        ("LG 7kg Washing Machine", "LG", 25999, 32999, "lg-washer"),
        ("Samsung Double Door Refrigerator", "Samsung", 28999, 35999, "samsung-fridge"),
        ("Philips Air Fryer", "Philips", 7999, 11999, "philips-airfryer"),
        ("Dyson V12 Vacuum", "Dyson", 39999, 52900, "dyson-v12"),
        ("IFB Microwave Oven", "IFB", 11999, 15999, "ifb-microwave"),
        ("Daikin 1.5 Ton AC", "Daikin", 35999, 45999, "daikin-ac"),
        ("Prestige Induction Cooktop", "Prestige", 2499, 3999, "prestige-induction")
    ],
    "Smartwatches": [
        ("Apple Watch Series 10", "Apple", 39999, 46900, "apple-watch"),
        ("Apple Watch Ultra 2", "Apple", 79999, 89900, "watch-ultra"),
        ("Samsung Galaxy Watch 7", "Samsung", 24999, 29999, "galaxy-watch"),
        ("Garmin Forerunner 265", "Garmin", 42999, 49999, "garmin"),
        ("Noise ColorFit Pro 5", "Noise", 2999, 4999, "noise-watch"),
        ("Amazfit GTR 4", "Amazfit", 12999, 16999, "amazfit")
    ]
}

number = 1
added = 0
updated = 0
skipped = 0

for category, products in catalog.items():
    for name, brand, price, original_price, image in products:

        product_id = f"P{number:03d}"

        item = {
            "product_id": product_id,
            "name": name,
            "brand": brand,
            "category": category,
            "price": price,
            "original_price": original_price,
            "stock": 25,
            "rating": Decimal("4.3"),
            "description": f"{name} by {brand}",
            "image_url": f"assets/products/{image}.webp"
        }

        try:
            table.put_item(
                Item=item,
                ConditionExpression="attribute_not_exists(product_id)"
            )

            added += 1
            print(f"Added {product_id}: {name}")

        except ClientError as error:

            if error.response["Error"]["Code"] != "ConditionalCheckFailedException":
                raise

            if product_id == "P001":
                table.update_item(
                    Key={"product_id": product_id},
                    UpdateExpression=(
                        "SET brand = :b, category = :c, "
                        "original_price = :o, rating = :r, "
                        "description = :d, image_url = :i"
                    ),
                    ExpressionAttributeValues={
                        ":b": brand,
                        ":c": category,
                        ":o": original_price,
                        ":r": Decimal("4.3"),
                        ":d": item["description"],
                        ":i": item["image_url"]
                    },
                    ConditionExpression="attribute_exists(product_id)"
                )

                updated += 1
                print(f"Updated {product_id}: {name}")

            else:
                skipped += 1
                print(f"Skipped existing product: {product_id}")

        number += 1

print("\nProduct seeding completed.")
print(f"Added: {added}")
print(f"Updated: {updated}")
print(f"Skipped: {skipped}")
