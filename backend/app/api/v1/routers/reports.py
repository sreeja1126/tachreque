from datetime import date

from fastapi import APIRouter, Depends, HTTPException

from app.core.dependencies import get_current_owner
from app.services.report_service import (
    get_sales_report,
    get_purchase_report,
)


router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)


@router.get("/sales")
def sales_report(
    start_date: date,
    end_date: date,
    current_owner: dict = Depends(get_current_owner),
):
    try:
        return get_sales_report(start_date, end_date)
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


@router.get("/purchases")
def purchases_report(
    current_owner: dict = Depends(get_current_owner),
):
    return get_purchase_report()