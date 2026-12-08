from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_owner
from app.schemas.purchase import PurchaseCreate, PurchaseResponse
from app.services.purchase_service import create_purchase, get_all_purchases

router = APIRouter(prefix="/purchases", tags=["Purchases"])


@router.post("", response_model=PurchaseResponse, status_code=status.HTTP_201_CREATED)
def add_purchase(
    data: PurchaseCreate,
    current_owner: dict = Depends(get_current_owner),
):
    try:
        return create_purchase(data.model_dump())
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get("", response_model=list[PurchaseResponse])
def list_purchases(
    current_owner: dict = Depends(get_current_owner),
):
    return get_all_purchases()