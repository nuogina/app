from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class CategoryType(str, Enum):
    MODE = "Mode"
    MAISON_CUISINE = "Maison & Cuisine"
    ACCESSOIRES = "Accessoires"

class ProductStatus(str, Enum):
    BESTSELLER = "bestseller"
    NOUVEAUTE = "nouveaute"
    REGULAR = "regular"

# Models
class ProductVariant(BaseModel):
    color: Optional[str] = None
    size: Optional[str] = None
    price_fcfa: int
    stock: int = 10

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description_short: str
    description_long: str
    price_fcfa: int
    category: CategoryType
    status: ProductStatus
    image_url: str
    variants: List[ProductVariant] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description_short: str
    description_long: str
    price_fcfa: int
    category: CategoryType
    status: ProductStatus
    image_url: str
    variants: List[ProductVariant] = []

class Category(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: CategoryType
    description: str
    image_url: str
    product_count: int = 0

class CartItem(BaseModel):
    product_id: str
    quantity: int
    variant_color: Optional[str] = None
    variant_size: Optional[str] = None

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    items: List[CartItem]
    total_fcfa: int
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    delivery_address: str
    payment_method: str  # "cod", "orange_money", "wave", "free_money", "card"
    status: str = "pending"  # "pending", "confirmed", "shipped", "delivered"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    items: List[CartItem]
    total_fcfa: int
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    delivery_address: str
    payment_method: str

class Newsletter(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    subscribed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NewsletterCreate(BaseModel):
    email: str

# Helper functions
def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'].replace('Z', '+00:00'))
    if isinstance(item.get('subscribed_at'), str):
        item['subscribed_at'] = datetime.fromisoformat(item['subscribed_at'].replace('Z', '+00:00'))
    return item

# Routes
@api_router.get("/")
async def root():
    return {"message": "MarcheTok API - Les tendances livrées au Sénégal"}

# Products endpoints
@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate):
    product_dict = product.dict()
    product_obj = Product(**product_dict)
    product_data = prepare_for_mongo(product_obj.dict())
    await db.products.insert_one(product_data)
    return product_obj

@api_router.get("/products", response_model=List[Product])
async def get_products():
    products = await db.products.find().to_list(1000)
    return [Product(**parse_from_mongo(product)) for product in products]

@api_router.get("/products/category/{category}", response_model=List[Product])
async def get_products_by_category(category: CategoryType):
    products = await db.products.find({"category": category}).to_list(1000)
    return [Product(**parse_from_mongo(product)) for product in products]

@api_router.get("/products/status/{status}", response_model=List[Product])
async def get_products_by_status(status: ProductStatus):
    products = await db.products.find({"status": status}).to_list(1000)
    return [Product(**parse_from_mongo(product)) for product in products]

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return Product(**parse_from_mongo(product))

# Categories endpoints
@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    categories = await db.categories.find().to_list(1000)
    return [Category(**category) for category in categories]

# Orders endpoints
@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate):
    order_dict = order.dict()
    order_obj = Order(**order_dict)
    order_data = prepare_for_mongo(order_obj.dict())
    await db.orders.insert_one(order_data)
    return order_obj

@api_router.get("/orders", response_model=List[Order])
async def get_orders():
    orders = await db.orders.find().to_list(1000)
    return [Order(**parse_from_mongo(order)) for order in orders]

# Newsletter endpoints
@api_router.post("/newsletter", response_model=Newsletter)
async def subscribe_newsletter(newsletter: NewsletterCreate):
    # Check if email already exists
    existing = await db.newsletter.find_one({"email": newsletter.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already subscribed")
    
    newsletter_obj = Newsletter(**newsletter.dict())
    newsletter_data = prepare_for_mongo(newsletter_obj.dict())
    await db.newsletter.insert_one(newsletter_data)
    return newsletter_obj

# Payment simulation endpoints (mock)
@api_router.post("/payment/process")
async def process_payment(payment_data: dict):
    """Mock payment processing endpoint"""
    payment_method = payment_data.get("method")
    amount = payment_data.get("amount")
    
    # Simulate payment processing
    if payment_method in ["orange_money", "wave", "free_money", "card", "cod"]:
        return {
            "success": True,
            "transaction_id": str(uuid.uuid4()),
            "method": payment_method,
            "amount": amount,
            "message": f"Paiement de {amount} FCFA traité avec succès via {payment_method}"
        }
    else:
        raise HTTPException(status_code=400, detail="Méthode de paiement non supportée")

# WhatsApp integration endpoint
@api_router.post("/whatsapp/order")
async def create_whatsapp_order(order_data: dict):
    """Create WhatsApp order link"""
    phone = "+221770000000"  # MarcheTok WhatsApp number
    
    product_name = order_data.get("product_name", "Produit")
    quantity = order_data.get("quantity", 1)
    total = order_data.get("total", 0)
    
    message = f"Bonjour MarcheTok! Je suis intéressé(e) par:\n\n"
    message += f"📦 Produit: {product_name}\n"
    message += f"🔢 Quantité: {quantity}\n"
    message += f"💰 Total: {total} FCFA\n\n"
    message += "Merci de me contacter pour finaliser ma commande."
    
    whatsapp_url = f"https://wa.me/{phone.replace('+', '')}?text={message}"
    
    return {
        "whatsapp_url": whatsapp_url,
        "phone": phone,
        "message": message
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Initialize demo data on startup
@app.on_event("startup")
async def initialize_demo_data():
    """Initialize demo products and categories"""
    
    # Check if data already exists
    existing_products = await db.products.count_documents({})
    if existing_products > 0:
        return
    
    # Demo products data
    demo_products = [
        # Fashion / Mode - Bestsellers
        {
            "name": "Robe Élégante Blanche",
            "description_short": "Robe moderne et élégante parfaite pour toutes occasions",
            "description_long": "Cette magnifique robe blanche allie style moderne et confort. Confectionnée dans un tissu de qualité supérieure, elle est parfaite pour les occasions spéciales ou le quotidien. Disponible en plusieurs tailles et couleurs.",
            "price_fcfa": 25000,
            "category": "Mode",
            "status": "bestseller",
            "image_url": "https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwyfHxmYXNoaW9uJTIwY2xvdGhpbmd8ZW58MHx8fHwxNzU4NzM1NzE3fDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Blanc", "size": "S", "price_fcfa": 25000, "stock": 10},
                {"color": "Blanc", "size": "M", "price_fcfa": 25000, "stock": 15},
                {"color": "Noir", "size": "L", "price_fcfa": 27000, "stock": 8}
            ]
        },
        {
            "name": "Collection Vêtements Tendance",
            "description_short": "Assortiment de vêtements à la mode pour tous les styles",
            "description_long": "Une collection soigneusement sélectionnée de vêtements tendance. Incluant des pièces modernes et stylées pour hommes et femmes. Matériaux de qualité et coupes ajustées pour un style impeccable.",
            "price_fcfa": 15000,
            "category": "Mode",
            "status": "bestseller",
            "image_url": "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwzfHxmYXNoaW9uJTIwY2xvdGhpbmd8ZW58MHx8fHwxNzU4NzM1NzE3fDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Multicolore", "size": "S", "price_fcfa": 15000, "stock": 20},
                {"color": "Multicolore", "size": "M", "price_fcfa": 15000, "stock": 25}
            ]
        },
        {
            "name": "Garde-Robe Moderne",
            "description_short": "Pièces essentielles pour une garde-robe moderne et stylée",
            "description_long": "Un ensemble de vêtements essentiels pour créer une garde-robe moderne. Incluant des pièces intemporelles et contemporaines qui se marient parfaitement entre elles.",
            "price_fcfa": 35000,
            "category": "Mode",
            "status": "bestseller",
            "image_url": "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHw0fHxmYXNoaW9uJTIwY2xvdGhpbmd8ZW58MHx8fHwxNzU4NzM1NzE3fDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Assortis", "size": "Unique", "price_fcfa": 35000, "stock": 12}
            ]
        },
        
        # Maison & Cuisine - Nouveautés
        {
            "name": "Salon Moderne Bois",
            "description_short": "Mobilier de salon en bois moderne et élégant",
            "description_long": "Ensemble de mobilier de salon en bois naturel au design moderne. Comprend canapé, table basse et éléments décoratifs. Parfait pour créer un espace de vie chaleureux et contemporain.",
            "price_fcfa": 180000,
            "category": "Maison & Cuisine",
            "status": "nouveaute",
            "image_url": "https://images.unsplash.com/photo-1616046229478-9901c5536a45?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwxfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzU4NzMyODA3fDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Bois naturel", "size": "Standard", "price_fcfa": 180000, "stock": 5}
            ]
        },
        {
            "name": "Décoration Table Minimaliste",
            "description_short": "Éléments décoratifs minimalistes pour embellir votre table",
            "description_long": "Collection d'accessoires décoratifs minimalistes incluant vases, bougeoirs et éléments design. Parfait pour créer une ambiance moderne et épurée dans votre intérieur.",
            "price_fcfa": 12000,
            "category": "Maison & Cuisine",
            "status": "nouveaute",
            "image_url": "https://images.unsplash.com/photo-1572048572872-2394404cf1f3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwyfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzU4NzMyODA3fDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Blanc/Or", "size": "Standard", "price_fcfa": 12000, "stock": 15}
            ]
        },
        {
            "name": "Salon Moderne avec Plantes",
            "description_short": "Aménagement salon moderne avec décoration végétale",
            "description_long": "Concept d'aménagement de salon moderne incluant mobilier contemporain et décoration végétale. Créez un espace de vie harmonieux alliant design moderne et nature.",
            "price_fcfa": 95000,
            "category": "Maison & Cuisine",
            "status": "nouveaute",
            "image_url": "https://images.unsplash.com/photo-1618220179428-22790b461013?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwzfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzU4NzMyODA3fDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Moderne", "size": "Ensemble", "price_fcfa": 95000, "stock": 3}
            ]
        },
        
        # Accessoires - Regular
        {
            "name": "Boucles d'Oreilles Rose",
            "description_short": "Élégantes boucles d'oreilles en pierre rose",
            "description_long": "Magnifiques boucles d'oreilles ornées de pierres roses. Bijoux de qualité supérieure, parfaits pour ajouter une touche d'élégance à vos tenues. Métal hypoallergénique.",
            "price_fcfa": 8500,
            "category": "Accessoires",
            "status": "regular",
            "image_url": "https://images.unsplash.com/photo-1668718003259-650efe62fbca?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxhY2Nlc3NvcmllcyUyMGpld2Vscnl8ZW58MHx8fHwxNzU4NzUzMjAwfDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Rose", "size": "Unique", "price_fcfa": 8500, "stock": 25}
            ]
        },
        {
            "name": "Bijoux Élégants Détail",
            "description_short": "Collection de bijoux fins et élégants",
            "description_long": "Sélection de bijoux raffinés incluant bagues, bracelets et pendentifs. Chaque pièce est soigneusement travaillée pour offrir un style unique et sophistiqué.",
            "price_fcfa": 15500,
            "category": "Accessoires",
            "status": "regular",
            "image_url": "https://images.unsplash.com/photo-1668718003065-9e776554620c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwyfHxhY2Nlc3NvcmllcyUyMGpld2Vscnl8ZW58MHx8fHwxNzU4NzUzMjAwfDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Or", "size": "Adjustable", "price_fcfa": 15500, "stock": 18}
            ]
        },
        {
            "name": "Collier Perles Dorées",
            "description_short": "Collier en perles dorées dans écrin de présentation",
            "description_long": "Superbe collier composé de perles dorées de qualité, présenté dans un élégant écrin. Parfait comme cadeau ou pour rehausser vos tenues spéciales. Fermoir sécurisé.",
            "price_fcfa": 22000,
            "category": "Accessoires",
            "status": "regular",
            "image_url": "https://images.unsplash.com/photo-1623680604940-848c86b7d589?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHw0fHxhY2Nlc3NvcmllcyUyMGpld2Vscnl8ZW58MHx8fHwxNzU4NzUzMjAwfDA&ixlib=rb-4.1.0&q=85",
            "variants": [
                {"color": "Doré", "size": "Standard", "price_fcfa": 22000, "stock": 12}
            ]
        }
    ]
    
    # Insert demo products
    for product_data in demo_products:
        product_obj = Product(**product_data)
        await db.products.insert_one(prepare_for_mongo(product_obj.dict()))
    
    # Initialize categories
    categories_data = [
        {
            "name": "Mode",
            "description": "Vêtements et chaussures tendance pour hommes et femmes",
            "image_url": "https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwY2xvdGhpbmd8ZW58MHx8fHwxNzU4NzM1NzE3fDA&ixlib=rb-4.1.0&q=85",
            "product_count": 3
        },
        {
            "name": "Maison & Cuisine",
            "description": "Décoration et ustensiles pour embellir votre intérieur",
            "image_url": "https://images.unsplash.com/photo-1616046229478-9901c5536a45?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwxfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzU4NzMyODA3fDA&ixlib=rb-4.1.0&q=85",
            "product_count": 3
        },
        {
            "name": "Accessoires",
            "description": "Bijoux, sacs et accessoires pour parfaire votre style",
            "image_url": "https://images.unsplash.com/photo-1668718003259-650efe62fbca?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxhY2Nlc3NvcmllcyUyMGpld2Vscnl8ZW58MHx8fHwxNzU4NzUzMjAwfDA&ixlib=rb-4.1.0&q=85",
            "product_count": 3
        }
    ]
    
    for category_data in categories_data:
        category_obj = Category(**category_data)
        await db.categories.insert_one(category_obj.dict())
    
    logger.info("Demo data initialized successfully")