"""
Service Restaurant - Schémas Pydantic
"""
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ──────────────── Catégorie Menu ────────────────

class CategorieMenuBase(BaseModel):
    nom: str
    description: Optional[str] = ""

class CategorieMenuCreate(CategorieMenuBase):
    pass

class CategorieMenuResponse(CategorieMenuBase):
    id: int

    class Config:
        from_attributes = True


# ──────────────── Menu Item ────────────────

class MenuItemBase(BaseModel):
    categorie_id: int
    nom: str
    description: Optional[str] = ""
    prix: float
    disponible: Optional[bool] = True
    image_url: Optional[str] = ""

class MenuItemCreate(MenuItemBase):
    pass

class MenuItemResponse(MenuItemBase):
    id: int

    class Config:
        from_attributes = True

class MenuItemDetail(MenuItemResponse):
    categorie: Optional[CategorieMenuResponse] = None

    class Config:
        from_attributes = True


# ──────────────── Commande ────────────────

class CommandeItemCreate(BaseModel):
    menu_item_id: int
    quantite: Optional[int] = 1

class CommandeCreate(BaseModel):
    reservation_id: Optional[int] = None
    table_numero: Optional[str] = ""
    items: List[CommandeItemCreate]
    note: Optional[str] = ""

class CommandeItemResponse(BaseModel):
    id: int
    menu_item_id: int
    quantite: int
    prix_unitaire: float

    class Config:
        from_attributes = True

class CommandeResponse(BaseModel):
    id: int
    reservation_id: Optional[int] = None
    table_numero: str
    statut: str
    total: float
    date_commande: datetime
    note: str

    class Config:
        from_attributes = True

class CommandeDetail(CommandeResponse):
    items: List[CommandeItemResponse] = []

    class Config:
        from_attributes = True

class CommandeTransfer(BaseModel):
    facture_id: int


# ──────────────── Tarifs ────────────────

class TarifChambreResponse(BaseModel):
    categorie: str
    tarif: float
    description: str
