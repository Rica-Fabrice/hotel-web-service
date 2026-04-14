"""
Service Inventaire — Point d'entrée FastAPI
Port : 8002
Gère le stock des articles et les opérations de ménage.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database import engine, Base, SessionLocal
from models import Article
from routers import stock, menage


def seed_data():
    """Insérer les articles initiaux si la base est vide."""
    db = SessionLocal()
    try:
        if db.query(Article).count() == 0:
            articles = [
                Article(nom="Gel douche", description="Gel douche individuel 30ml", quantite_stock=50, seuil_alerte=10),
                Article(nom="Papier hygiénique", description="Rouleau papier hygiénique", quantite_stock=50, seuil_alerte=10),
                Article(nom="Pantoufle", description="Paire de pantoufles jetables", quantite_stock=50, seuil_alerte=10),
                Article(nom="Brosse à dent", description="Kit brosse à dent + dentifrice", quantite_stock=50, seuil_alerte=10),
            ]
            db.add_all(articles)
            db.commit()
            print("[OK] Stock initial insere (4 articles x 50 unites)")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialisation au démarrage."""
    Base.metadata.create_all(bind=engine)
    seed_data()
    yield


app = FastAPI(
    title="Service Inventaire - API SOA",
    description="Microservice de gestion du stock et des opérations de ménage.",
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
app.include_router(stock.router)
app.include_router(menage.router)


@app.get("/", tags=["Health"])
def root():
    """Point de santé du service."""
    return {
        "service": "Service Inventaire",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8002, reload=True)
