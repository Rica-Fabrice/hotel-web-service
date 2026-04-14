"""
Service Hôtel — Schémas Pydantic (validation entrée/sortie)
"""
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ──────────────── Chambre ────────────────

class ChambreBase(BaseModel):
    numero: str
    categorie: str
    tarif: float
    description: Optional[str] = ""

class ChambreCreate(ChambreBase):
    pass

class ChambreResponse(ChambreBase):
    id: int
    statut: str

    class Config:
        from_attributes = True

class ChambreUpdateStatut(BaseModel):
    statut: str


# ──────────────── Client ────────────────

class ClientBase(BaseModel):
    nom: str
    prenom: str
    email: str
    telephone: Optional[str] = ""
    piece_identite: Optional[str] = ""

class ClientCreate(ClientBase):
    pass

class ClientResponse(ClientBase):
    id: int
    date_creation: datetime

    class Config:
        from_attributes = True


# ──────────────── Reservation ────────────────

class ReservationBase(BaseModel):
    client_id: int
    chambre_id: int
    date_arrivee: datetime
    date_depart: datetime

class ReservationCreate(ReservationBase):
    pass

class ReservationResponse(ReservationBase):
    id: int
    statut: str
    date_creation: datetime

    class Config:
        from_attributes = True

class ReservationDetail(ReservationResponse):
    client: Optional[ClientResponse] = None
    chambre: Optional[ChambreResponse] = None
    facture: Optional["FactureResponse"] = None

    class Config:
        from_attributes = True


# ──────────────── Facture ────────────────

class FactureBase(BaseModel):
    reservation_id: int
    montant_chambre: float
    montant_restaurant: Optional[float] = 0.0

class FactureCreate(FactureBase):
    pass

class FactureResponse(FactureBase):
    id: int
    total: float
    date_emission: datetime
    statut_paiement: str

    class Config:
        from_attributes = True

class FactureAddRestaurant(BaseModel):
    montant_restaurant: float


# ──────────────── Dashboard ────────────────

class DashboardResponse(BaseModel):
    total_chambres: int
    chambres_occupees: int
    chambres_propres: int
    chambres_sales: int
    reservations_jour: int
    ca_jour: float
    factures_jour: int
