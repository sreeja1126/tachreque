from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_owner
from app.schemas.sales import SaleCreate, SaleResponse
from app.services.sales_service import create_sale, get_all_sales


router = APIRouter(
    prefix="/sales",
    tags=["Sales"],
)


@router.post(
    "",
    response_model=SaleResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_sale(
    data: SaleCreate,
    current_owner: dict = Depends(get_current_owner),
):
    try:
        return create_sale(data.model_dump())
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "",
    response_model=list[SaleResponse],
)
def list_sales(
    current_owner: dict = Depends(get_current_owner),
):
    return get_all_sales()