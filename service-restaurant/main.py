"""
Service Restaurant — Point d'entrée FastAPI
Port : 8003
Gère les menus à la carte et les commandes du restaurant.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database import engine, Base, SessionLocal
from models import CategorieMenu, MenuItem
from routers import menu, orders


def seed_data():
    """Insérer les menus initiaux si la base est vide."""
    db = SessionLocal()
    try:
        if db.query(CategorieMenu).count() == 0:
            # Catégories
            entrees = CategorieMenu(nom="Entrées", description="Nos entrées fraîches et de saison")
            plats = CategorieMenu(nom="Plats Principaux", description="Nos plats signatures")
            desserts = CategorieMenu(nom="Desserts", description="Nos desserts artisanaux")
            boissons = CategorieMenu(nom="Boissons", description="Carte des boissons")
            db.add_all([entrees, plats, desserts, boissons])
            db.flush()

            # Items
            items = [
                # Entrées
                MenuItem(categorie_id=entrees.id, nom="Soupe du jour", description="Soupe maison aux légumes de saison", prix=8.0),
                MenuItem(categorie_id=entrees.id, nom="Salade César", description="Laitue, parmesan, croûtons, sauce César", prix=12.0),
                MenuItem(categorie_id=entrees.id, nom="Carpaccio de saumon", description="Saumon frais, câpres, citron, huile d'olive", prix=15.0),
                # Plats
                MenuItem(categorie_id=plats.id, nom="Steak grillé", description="Entrecôte 300g, sauce au poivre, frites maison", prix=28.0),
                MenuItem(categorie_id=plats.id, nom="Saumon rôti", description="Filet de saumon, risotto crémeux, légumes", prix=24.0),
                MenuItem(categorie_id=plats.id, nom="Risotto aux champignons", description="Risotto crémeux, champignons des bois, parmesan", prix=18.0),
                MenuItem(categorie_id=plats.id, nom="Poulet fermier rôti", description="Poulet entier rôti, herbes de Provence", prix=22.0),
                # Desserts
                MenuItem(categorie_id=desserts.id, nom="Crème brûlée", description="Crème brûlée à la vanille de Madagascar", prix=9.0),
                MenuItem(categorie_id=desserts.id, nom="Tiramisu", description="Tiramisu classique au mascarpone et café", prix=10.0),
                MenuItem(categorie_id=desserts.id, nom="Fondant au chocolat", description="Cœur coulant, glace vanille", prix=11.0),
                # Boissons
                MenuItem(categorie_id=boissons.id, nom="Eau minérale", description="Bouteille 50cl", prix=3.0),
                MenuItem(categorie_id=boissons.id, nom="Jus de fruits frais", description="Orange, pomme ou ananas", prix=5.0),
                MenuItem(categorie_id=boissons.id, nom="Café expresso", description="Café arabica premium", prix=3.5),
            ]
            db.add_all(items)
            db.commit()
            print("[OK] Menu initial insere (4 categories, 13 plats)")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialisation au démarrage."""
    Base.metadata.create_all(bind=engine)
    seed_data()
    yield


app = FastAPI(
    title="Service Restaurant - API SOA",
    description="Microservice de gestion du restaurant : menus à la carte et commandes.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS pour le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enregistrement des routers
app.include_router(menu.router)
app.include_router(orders.router)


@app.get("/", tags=["Health"])
def root():
    """Point de santé du service."""
    return {
        "service": "Service Restaurant",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8003, reload=True)
