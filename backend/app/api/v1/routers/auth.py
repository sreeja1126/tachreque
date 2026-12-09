
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import settings
from app.core.security import verify_password, create_access_token
from app.core.dependencies import get_current_owner
from app.schemas.auth import LoginRequest, TokenResponse


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post("/login", response_model=TokenResponse)
def login(login_data: LoginRequest):

    if not settings.SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="JWT secret key is not configured",
        )

    if not settings.DEMO_OWNER_PASSWORD_HASH:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Demo owner password hash is not configured",
        )

    username_valid = (
        login_data.username == settings.DEMO_OWNER_USERNAME
    )

    password_valid = verify_password(
        login_data.password,
        settings.DEMO_OWNER_PASSWORD_HASH,
    )

    if not username_valid or not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid demo credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        {
            "sub": "1",
            "role": "owner",
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.get("/protected")
def protected_route(
    current_owner: dict = Depends(get_current_owner),
):
    return {
        "message": "You are authenticated",
        "owner": current_owner,
    }
