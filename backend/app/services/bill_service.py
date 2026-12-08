from app.services.sales_service import (
    get_all_sales,
    get_sale_by_invoice,
)


def get_all_bills() -> list:
    return get_all_sales()


def get_bill(invoice_no: str) -> dict | None:
    return get_sale_by_invoice(invoice_no)