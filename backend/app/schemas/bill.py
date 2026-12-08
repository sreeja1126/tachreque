from decimal import Decimal
from pydantic import BaseModel


class BillResponse(BaseModel):
    id: int
    invoice_no: str
    customer_name: str
    customer_phone: str
    item_name: str
    metal_type: str
    weight_grams: Decimal
    price_per_gram: Decimal
    subtotal: Decimal
    gst_rate: Decimal
    gst_amount: Decimal
    grand_total: Decimal
    remaining_stock_grams: Decimal