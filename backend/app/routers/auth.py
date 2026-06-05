from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.models.auth import UserRegister, UserLogin, UserOut, Token
from app.services.auth import (
    MOCK_USERS_DB,
    get_password_hash,
    verify_password,
    create_access_token,
    decode_access_token
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme)) -> UserOut:
    """
    Dependency to validate access tokens and extract the authenticated user.
    """
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate authorization token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    username = payload.get("sub")
    if not username or username not in MOCK_USERS_DB:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User session invalid or expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_data = MOCK_USERS_DB[username]
    return UserOut(username=user_data["username"], email=user_data["email"])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register_user(user: UserRegister):
    """
    Registers a new user inside the mock database store.
    """
    if user.username in MOCK_USERS_DB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    hashed_pwd = get_password_hash(user.password)
    MOCK_USERS_DB[user.username] = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_pwd
    }
    return UserOut(username=user.username, email=user.email)

@router.post("/login", response_model=Token)
def login_user(credentials: UserLogin):
    """
    Verifies credentials and returns a secure JWT Token.
    """
    user = MOCK_USERS_DB.get(credentials.username)
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid username or password"
        )
    
    access_token = create_access_token(data={"sub": credentials.username})
    return Token(access_token=access_token, token_type="bearer")

@router.get("/me", response_model=UserOut)
def read_current_user(current_user: UserOut = Depends(get_current_user)):
    """
    Returns the currently logged in user metadata.
    """
    return current_user
