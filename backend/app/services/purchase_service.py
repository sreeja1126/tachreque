from decimal import Decimal
from app.services.inventory_service import add_opening_stock

# Synthetic purchase history for demonstration.
# Records reset when the backend server restarts.
_purchases = []
_next_purchase_id = 1


def create_purchase(data: dict) -> dict:
    global _next_purchase_id

    metal = data["metal_type"].strip().lower()

    if metal not in ("gold", "silver"):
        raise ValueError("Metal type must be gold or silver")

    weight = Decimal(str(data["weight_grams"]))
    price = Decimal(str(data["price_per_gram"]))

    if weight <= 0 or price <= 0:
        raise ValueError("Weight and price must be greater than zero")

    total_amount = weight * price

    # Add purchased metal to the shared inventory.
    add_opening_stock(metal, weight)

    purchase = {
        "id": _next_purchase_id,
        "supplier_name": data["supplier_name"].strip(),
        "metal_type": metal,
        "weight_grams": weight,
        "price_per_gram": price,
        "total_amount": total_amount,
        "notes": data.get("notes"),
    }

    _purchases.append(purchase)
    _next_purchase_id += 1

    return purchase


def get_all_purchases() -> list:
    return _purchases