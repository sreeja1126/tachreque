from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_owner
from app.services.dashboard_service import get_dashboard_summary


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/summary")
def dashboard_summary(
    current_owner: dict = Depends(get_current_owner),
):
    return get_dashboard_summary()