from decimal import Decimal
from pydantic import BaseModel, Field


class SaleCreate(BaseModel):
    customer_name: str = Field(min_length=1, max_length=100)
    customer_phone: str = Field(min_length=10, max_length=15)
    item_name: str = Field(min_length=1, max_length=100)
    metal_type: str = Field(min_length=1, max_length=20)
    weight_grams: Decimal = Field(gt=0)
    price_per_gram: Decimal = Field(gt=0)


class SaleResponse(BaseModel):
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