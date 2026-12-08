from datetime import date
from decimal import Decimal

from app.services.inventory_service import get_current_stock
from app.services.sales_service import get_all_sales
from app.services.purchase_service import get_all_purchases


def get_dashboard_summary():
    today = date.today()

    sales = get_all_sales()
    purchases = get_all_purchases()
    stock = get_current_stock()

    today_sales = [
        sale for sale in sales
        if sale["invoice_no"].startswith(
            f"TACH-{today.strftime('%Y%m%d')}-"
        )
    ]

    today_purchases = [
        purchase for purchase in purchases
        if purchase.get("created_at") == today
    ]

    total_sales = sum(
        (sale["grand_total"] for sale in sales),
        Decimal("0.00"),
    )

    today_revenue = sum(
        (sale["grand_total"] for sale in today_sales),
        Decimal("0.00"),
    )

    total_purchase_value = sum(
        (purchase["total_amount"] for purchase in purchases),
        Decimal("0.00"),
    )

    return {
        "date": str(today),
        "today": {
            "sales_count": len(today_sales),
            "revenue": str(today_revenue),
            "invoice_count": len(today_sales),
            "purchase_count": len(today_purchases),
        },
        "overall": {
            "total_sales_count": len(sales),
            "total_revenue": str(total_sales),
            "total_purchase_count": len(purchases),
            "total_purchase_value": str(total_purchase_value),
            "total_invoices": len(sales),
        },
        "inventory": {
            "gold_weight_grams": str(stock["gold_weight_grams"]),
            "silver_weight_grams": str(stock["silver_weight_grams"]),
        },
    }