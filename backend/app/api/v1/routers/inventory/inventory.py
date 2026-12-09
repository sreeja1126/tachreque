
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_owner
from app.schemas.inventory import (
    OpeningStockRequest,
    OpeningStockResponse,
    CurrentStockResponse,
)
from app.services.inventory_service import (
    add_opening_stock,
    get_current_stock,
    get_metal_stock,
)

router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"],
)


@router.post(
    "/opening-stock",
    response_model=OpeningStockResponse,
)
def add_opening_stock_route(
    data: OpeningStockRequest,
    current_owner: dict = Depends(get_current_owner),
):
    try:
        return add_opening_stock(
            metal_type=data.metal_type,
            weight_grams=data.weight_grams,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "",
    response_model=CurrentStockResponse,
)
def get_current_stock_route(
    current_owner: dict = Depends(get_current_owner),
):
    return get_current_stock()


@router.get(
    "/gold",
    response_model=dict[str, str],
)
def get_gold_stock_route(
    current_owner: dict = Depends(get_current_owner),
):
    return get_metal_stock("gold")


@router.get(
    "/silver",
    response_model=dict[str, str],
)
def get_silver_stock_route(
    current_owner: dict = Depends(get_current_owner),
):
    return get_metal_stock("silver")
