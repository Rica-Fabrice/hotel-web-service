"""
Service Inventaire - Schémas Pydantic
"""
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ──────────────── Article / Stock ────────────────

class ArticleResponse(BaseModel):
    id: int
    nom: str
    description: str
    quantite_stock: int
    seuil_alerte: int

    class Config:
        from_attributes = True

class StockUpdate(BaseModel):
    quantite: int
    motif: Optional[str] = "Mise à jour manuelle"

class StockConsume(BaseModel):
    chambre_id: int


# ──────────────── Ménage ────────────────

class MenageCreate(BaseModel):
    chambre_id: int
    effectue_par: Optional[str] = "Femme de ménage"

class MenageResponse(BaseModel):
    id: int
    chambre_id: int
    date_menage: datetime
    effectue_par: str
    statut: str
    notifie_reception: bool

    class Config:
        from_attributes = True


# ──────────────── Mouvement Stock ────────────────

class MouvementResponse(BaseModel):
    id: int
    article_id: int
    quantite: int
    type: str
    date: datetime
    motif: str

    class Config:
        from_attributes = True


# ──────────────── Dashboard Comptable ────────────────

class StockDashboardResponse(BaseModel):
    articles: List[ArticleResponse]
    alertes: List[str]
    total_menages_jour: int
    consommation_jour: List[MouvementResponse]
