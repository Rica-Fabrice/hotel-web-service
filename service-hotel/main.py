"""
Service Hôtel — Point d'entrée FastAPI
Port : 8001
Gère les chambres, clients, réservations et factures.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import datetime, timedelta

from database import engine, Base, SessionLocal
from models import Chambre, Client, CategorieEnum, StatutChambreEnum
from routers import rooms, clients, reservations, invoices


def seed_data():
    """Insérer les données initiales si la base est vide."""
    db = SessionLocal()
    try:
        if db.query(Chambre).count() == 0:
            chambres = [
                # Standard (×5) : 80€/nuit
                Chambre(numero="101", categorie=CategorieEnum.STANDARD.value, tarif=80.0, description="Chambre Standard - Vue jardin"),
                Chambre(numero="102", categorie=CategorieEnum.STANDARD.value, tarif=80.0, description="Chambre Standard - Vue jardin"),
                Chambre(numero="103", categorie=CategorieEnum.STANDARD.value, tarif=80.0, description="Chambre Standard - Vue piscine"),
                Chambre(numero="104", categorie=CategorieEnum.STANDARD.value, tarif=80.0, description="Chambre Standard - Vue piscine"),
                Chambre(numero="105", categorie=CategorieEnum.STANDARD.value, tarif=80.0, description="Chambre Standard - Vue ville"),
                # Suite Senior (×3) : 150€/nuit
                Chambre(numero="201", categorie=CategorieEnum.SUITE_SENIOR.value, tarif=150.0, description="Suite Senior - Balcon panoramique"),
                Chambre(numero="202", categorie=CategorieEnum.SUITE_SENIOR.value, tarif=150.0, description="Suite Senior - Jacuzzi privatif"),
                Chambre(numero="203", categorie=CategorieEnum.SUITE_SENIOR.value, tarif=150.0, description="Suite Senior - Salon séparé"),
                # Suite Prestige (×2) : 250€/nuit
                Chambre(numero="301", categorie=CategorieEnum.SUITE_PRESTIGE.value, tarif=250.0, description="Suite Prestige - Terrasse privée"),
                Chambre(numero="302", categorie=CategorieEnum.SUITE_PRESTIGE.value, tarif=250.0, description="Suite Prestige - Vue mer panoramique"),
            ]
            db.add_all(chambres)

            # Clients de test
            clients_test = [
                Client(nom="Dupont", prenom="Jean", email="jean.dupont@email.com", telephone="+33612345678", piece_identite="CNI-123456"),
                Client(nom="Martin", prenom="Sophie", email="sophie.martin@email.com", telephone="+33698765432", piece_identite="PASSEPORT-789012"),
            ]
            db.add_all(clients_test)
            db.commit()
            print("[OK] Donnees initiales inserees (10 chambres, 2 clients)")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialisation au démarrage."""
    Base.metadata.create_all(bind=engine)
    seed_data()
    yield


app = FastAPI(
    title="Service Hotel - API SOA",
    description="Microservice de gestion hôtelière : chambres, clients, réservations et factures.",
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
app.include_router(rooms.router)
app.include_router(clients.router)
app.include_router(reservations.router)
app.include_router(invoices.router)


@app.get("/", tags=["Health"])
def root():
    """Point de santé du service."""
    return {
        "service": "Service Hôtel",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/dashboard", tags=["Dashboard"])
def dashboard(db=None):
    """
    Tableau de bord global.
    BPMN : 'Clôturer la journée et vérifier stocks'
    """
    from database import get_db, SessionLocal
    from models import Facture, Reservation
    from datetime import datetime, timedelta

    db = SessionLocal()
    try:
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        tomorrow = today + timedelta(days=1)

        total_chambres = db.query(Chambre).count()
        occupees = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.OCCUPEE.value).count()
        propres = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.PROPRE.value).count()
        sales = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.SALE.value).count()

        reservations_jour = db.query(Reservation).filter(
            Reservation.date_creation >= today,
            Reservation.date_creation < tomorrow,
        ).count()

        factures_jour = db.query(Facture).filter(
            Facture.date_emission >= today,
            Facture.date_emission < tomorrow,
        ).all()

        ca_jour = sum(f.total for f in factures_jour)

        return {
            "total_chambres": total_chambres,
            "chambres_occupees": occupees,
            "chambres_propres": propres,
            "chambres_sales": sales,
            "reservations_jour": reservations_jour,
            "ca_jour": ca_jour,
            "factures_jour": len(factures_jour),
        }
    finally:
        db.close()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
