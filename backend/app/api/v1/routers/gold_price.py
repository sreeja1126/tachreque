
from fastapi import APIRouter, Depends, HTTPException

from app.core.dependencies import get_current_owner
from app.services.gold_price_service import get_gold_price


router = APIRouter(
    prefix="/gold-price",
    tags=["Gold Price"],
)


@router.get("")
def current_gold_price(
    current_owner: dict = Depends(get_current_owner),
):
    try:
        return get_gold_price()

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error),
        )
