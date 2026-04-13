from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import secrets

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'micheladas_alucin')]

# JWT Settings
SECRET_KEY = os.environ.get('JWT_SECRET', secrets.token_urlsafe(32))
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI(title="Micheladas El ALUCIN API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserRegister(BaseModel):
    email: str
    password: str
    name: str
    phone: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    phone: str
    points: int = 0
    total_purchases: int = 0
    is_vip: bool = False
    role: str = "client"
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class AddPointsRequest(BaseModel):
    user_id: str
    points: int
    point_type: str  # "compra" or "historia"
    description: Optional[str] = None

class PointHistory(BaseModel):
    id: str
    user_id: str
    points: int
    point_type: str
    description: str
    created_at: datetime

class RedeemRewardRequest(BaseModel):
    user_id: str

class ClientSearchResult(BaseModel):
    id: str
    email: str
    name: str
    phone: str
    points: int
    is_vip: bool

# ==================== HELPERS ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    return user

def user_to_response(user: dict) -> UserResponse:
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        phone=user["phone"],
        points=user.get("points", 0),
        total_purchases=user.get("total_purchases", 0),
        is_vip=user.get("is_vip", False),
        role=user.get("role", "client"),
        created_at=user["created_at"]
    )

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    # Check if email exists
    existing = await db.users.find_one({"email": user_data.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="El correo ya está registrado")
    
    # Create user
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email.lower(),
        "password_hash": get_password_hash(user_data.password),
        "name": user_data.name,
        "phone": user_data.phone,
        "points": 0,
        "total_purchases": 0,
        "is_vip": False,
        "role": "client",
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(user)
    
    # Create token
    access_token = create_access_token({"sub": user_id})
    
    return TokenResponse(
        access_token=access_token,
        user=user_to_response(user)
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email.lower()})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos")
    
    access_token = create_access_token({"sub": user["id"]})
    
    return TokenResponse(
        access_token=access_token,
        user=user_to_response(user)
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return user_to_response(current_user)

# ==================== CLIENT ROUTES ====================

@api_router.get("/clients/search")
async def search_clients(q: str, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Solo administradores pueden buscar clientes")
    
    # Search by name, email or phone
    query = {
        "$or": [
            {"name": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}},
            {"phone": {"$regex": q, "$options": "i"}}
        ],
        "role": "client"
    }
    
    clients = await db.users.find(query).limit(20).to_list(20)
    return [
        ClientSearchResult(
            id=c["id"],
            email=c["email"],
            name=c["name"],
            phone=c["phone"],
            points=c.get("points", 0),
            is_vip=c.get("is_vip", False)
        )
        for c in clients
    ]

@api_router.get("/clients", response_model=List[ClientSearchResult])
async def get_all_clients(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Solo administradores pueden ver clientes")
    
    clients = await db.users.find({"role": "client"}).sort("points", -1).limit(100).to_list(100)
    return [
        ClientSearchResult(
            id=c["id"],
            email=c["email"],
            name=c["name"],
            phone=c["phone"],
            points=c.get("points", 0),
            is_vip=c.get("is_vip", False)
        )
        for c in clients
    ]

# ==================== POINTS ROUTES ====================

@api_router.post("/points/add")
async def add_points(request: AddPointsRequest, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Solo administradores pueden agregar puntos")
    
    # Find the user
    user = await db.users.find_one({"id": request.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    # Determine points based on type
    if request.point_type == "compra":
        points_to_add = 3
        description = request.description or "Puntos por compra"
    elif request.point_type == "historia":
        points_to_add = 7
        description = request.description or "Puntos por historia en redes"
    else:
        points_to_add = request.points
        description = request.description or "Puntos adicionales"
    
    # Update user points
    new_points = user.get("points", 0) + points_to_add
    new_purchases = user.get("total_purchases", 0) + (1 if request.point_type == "compra" else 0)
    
    # Check for VIP status (after 10 purchases)
    is_vip = new_purchases >= 10 or user.get("is_vip", False)
    
    await db.users.update_one(
        {"id": request.user_id},
        {"$set": {
            "points": new_points,
            "total_purchases": new_purchases,
            "is_vip": is_vip
        }}
    )
    
    # Record in history
    history_entry = {
        "id": str(uuid.uuid4()),
        "user_id": request.user_id,
        "points": points_to_add,
        "point_type": request.point_type,
        "description": description,
        "added_by": current_user["id"],
        "created_at": datetime.utcnow()
    }
    await db.points_history.insert_one(history_entry)
    
    return {
        "success": True,
        "message": f"Se agregaron {points_to_add} puntos",
        "new_total": new_points,
        "is_vip": is_vip
    }

@api_router.get("/points/history", response_model=List[PointHistory])
async def get_points_history(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    
    history = await db.points_history.find({"user_id": user_id}).sort("created_at", -1).limit(50).to_list(50)
    
    return [
        PointHistory(
            id=h["id"],
            user_id=h["user_id"],
            points=h["points"],
            point_type=h["point_type"],
            description=h["description"],
            created_at=h["created_at"]
        )
        for h in history
    ]

@api_router.get("/points/history/{user_id}", response_model=List[PointHistory])
async def get_user_points_history(user_id: str, current_user: dict = Depends(get_current_user)):
    # Admin can see any user's history, clients can only see their own
    if current_user.get("role") != "admin" and current_user["id"] != user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    history = await db.points_history.find({"user_id": user_id}).sort("created_at", -1).limit(50).to_list(50)
    
    return [
        PointHistory(
            id=h["id"],
            user_id=h["user_id"],
            points=h["points"],
            point_type=h["point_type"],
            description=h["description"],
            created_at=h["created_at"]
        )
        for h in history
    ]

# ==================== REWARDS ROUTES ====================

@api_router.post("/rewards/redeem")
async def redeem_reward(request: RedeemRewardRequest, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Solo administradores pueden canjear premios")
    
    user = await db.users.find_one({"id": request.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    current_points = user.get("points", 0)
    if current_points < 50:
        raise HTTPException(status_code=400, detail=f"Puntos insuficientes. Tiene {current_points}, necesita 50")
    
    # Deduct points
    new_points = current_points - 50
    await db.users.update_one(
        {"id": request.user_id},
        {"$set": {"points": new_points}}
    )
    
    # Record reward
    reward = {
        "id": str(uuid.uuid4()),
        "user_id": request.user_id,
        "reward_type": "bebida_gratis",
        "points_used": 50,
        "redeemed_by": current_user["id"],
        "created_at": datetime.utcnow()
    }
    await db.rewards.insert_one(reward)
    
    # Record in history as negative points
    history_entry = {
        "id": str(uuid.uuid4()),
        "user_id": request.user_id,
        "points": -50,
        "point_type": "canje",
        "description": "Canje: Bebida GRATIS",
        "added_by": current_user["id"],
        "created_at": datetime.utcnow()
    }
    await db.points_history.insert_one(history_entry)
    
    return {
        "success": True,
        "message": "¡Bebida GRATIS canjeada!",
        "new_points": new_points
    }

@api_router.get("/rewards/history")
async def get_rewards_history(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    
    if current_user.get("role") == "admin":
        # Admin sees all rewards
        rewards = await db.rewards.find().sort("created_at", -1).limit(50).to_list(50)
    else:
        # Client sees only their rewards
        rewards = await db.rewards.find({"user_id": user_id}).sort("created_at", -1).limit(50).to_list(50)
    
    return rewards

# ==================== MENU/PRICES ROUTES ====================

@api_router.get("/menu")
async def get_menu():
    return {
        "promotions": {
            "azulitos_rojitos": [
                {"quantity": 2, "price": 160},
                {"quantity": 3, "price": 230},
                {"quantity": 4, "price": 300},
                {"quantity": 5, "price": 360}
            ],
            "mojitos": [
                {"quantity": 2, "price": 170},
                {"quantity": 3, "price": 245},
                {"quantity": 4, "price": 330},
                {"quantity": 5, "price": 410}
            ]
        },
        "points_info": {
            "compra": 3,
            "historia": 7,
            "reward_threshold": 50
        }
    }

# ==================== ADMIN SETUP ====================

@api_router.post("/setup/admin")
async def setup_admin():
    """Create initial admin user if doesn't exist"""
    admin_email = "admin@alucin.com"
    existing = await db.users.find_one({"email": admin_email})
    
    if existing:
        return {"message": "Admin ya existe", "email": admin_email}
    
    admin_id = str(uuid.uuid4())
    admin = {
        "id": admin_id,
        "email": admin_email,
        "password_hash": get_password_hash("alucin2024"),
        "name": "Administrador",
        "phone": "0000000000",
        "points": 0,
        "total_purchases": 0,
        "is_vip": True,
        "role": "admin",
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(admin)
    
    return {
        "message": "Admin creado exitosamente",
        "email": admin_email,
        "password": "alucin2024"
    }

@api_router.get("/")
async def root():
    return {"message": "Micheladas El ALUCIN API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
