from decimal import Decimal
from pydantic import BaseModel, Field


class PurchaseCreate(BaseModel):
    supplier_name: str = Field(min_length=1, max_length=100)
    metal_type: str = Field(min_length=1, max_length=20)
    weight_grams: Decimal = Field(gt=0)
    price_per_gram: Decimal = Field(gt=0)
    notes: str | None = None


class PurchaseResponse(BaseModel):
    id: int
    supplier_name: str
    metal_type: str
    weight_grams: Decimal
    price_per_gram: Decimal
    total_amount: Decimal
    notes: str | None = None