from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_owner
from app.schemas.bill import BillResponse
from app.services.bill_service import get_all_bills, get_bill


router = APIRouter(
    prefix="/bills",
    tags=["Billing"],
)


@router.get(
    "",
    response_model=list[BillResponse],
)
def list_bills(
    current_owner: dict = Depends(get_current_owner),
):
    return get_all_bills()


@router.get(
    "/{invoice_no}",
    response_model=BillResponse,
)
def get_bill_details(
    invoice_no: str,
    current_owner: dict = Depends(get_current_owner),
):
    bill = get_bill(invoice_no)

    if bill is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invoice not found",
        )

    return bill