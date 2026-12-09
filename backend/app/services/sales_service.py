from decimal import Decimal, ROUND_HALF_UP
from datetime import datetime

from app.services.inventory_service import deduct_stock


# Demo GST rate: configurable here.
GST_RATE = Decimal("3.00")

_sales = []
_next_sale_id = 1


def money(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def create_sale(data: dict) -> dict:
    global _next_sale_id

    metal = data["metal_type"].strip().lower()

    if metal not in ("gold", "silver"):
        raise ValueError("Metal type must be gold or silver")

    weight = Decimal(str(data["weight_grams"]))
    price = Decimal(str(data["price_per_gram"]))

    if weight <= 0 or price <= 0:
        raise ValueError("Weight and price must be greater than zero")

    subtotal = money(weight * price)
    gst_amount = money(subtotal * GST_RATE / Decimal("100"))
    grand_total = money(subtotal + gst_amount)

    # Validate and deduct inventory.
    stock_result = deduct_stock(metal, weight)

    sale = {
        "id": _next_sale_id,
        "invoice_no": f"TACH-{datetime.now().strftime('%Y%m%d')}-{_next_sale_id:04d}",
        "customer_name": data["customer_name"].strip(),
        "customer_phone": data["customer_phone"].strip(),
        "item_name": data["item_name"].strip(),
        "metal_type": metal,
        "weight_grams": weight,
        "price_per_gram": price,
        "subtotal": subtotal,
        "gst_rate": GST_RATE,
        "gst_amount": gst_amount,
        "grand_total": grand_total,
        "remaining_stock_grams": stock_result["remaining_weight_grams"],
    }

    _sales.append(sale)
    _next_sale_id += 1

    return sale


def get_all_sales() -> list:
    return list(_sales)


def get_sale_by_invoice(invoice_no: str) -> dict | None:
    for sale in _sales:
        if sale["invoice_no"] == invoice_no:
            return sale

    return None