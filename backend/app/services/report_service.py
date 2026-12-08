from datetime import date

from app.services.sales_service import get_all_sales
from app.services.purchase_service import get_all_purchases


def get_sales_report(start_date: date, end_date: date):
    if start_date > end_date:
        raise ValueError("Start date cannot be after end date")

    sales = [
        sale for sale in get_all_sales()
        if start_date <= date.fromisoformat(
            sale["invoice_no"].split("-")[1]
        ) <= end_date
    ]

    total_revenue = sum(
        (sale["grand_total"] for sale in sales),
        start=0,
    )

    return {
        "start_date": str(start_date),
        "end_date": str(end_date),
        "total_sales": len(sales),
        "total_revenue": str(total_revenue),
        "sales": sales,
    }


def get_purchase_report():
    purchases = get_all_purchases()

    total_purchase_value = sum(
        (purchase["total_amount"] for purchase in purchases),
        start=0,
    )

    return {
        "total_purchases": len(purchases),
        "total_purchase_value": str(total_purchase_value),
        "purchases": purchases,
    }