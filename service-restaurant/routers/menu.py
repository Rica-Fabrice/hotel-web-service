"""
Service Restaurant — Router Menu
Gestion des catégories et plats du menu, diffusés sur site web et Facebook.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import CategorieMenu, MenuItem
from schemas import (
    CategorieMenuCreate, CategorieMenuResponse,
    MenuItemCreate, MenuItemResponse, MenuItemDetail,
    TarifChambreResponse,
)

router = APIRouter(prefix="/menu", tags=["Menu"])


# ──────────────── Catégories ────────────────

@router.get("/categories", response_model=List[CategorieMenuResponse])
def list_categories(db: Session = Depends(get_db)):
    """Liste toutes les catégories du menu."""
    return db.query(CategorieMenu).all()


@router.post("/categories", response_model=CategorieMenuResponse, status_code=201)
def create_category(data: CategorieMenuCreate, db: Session = Depends(get_db)):
    """Créer une nouvelle catégorie."""
    existing = db.query(CategorieMenu).filter(CategorieMenu.nom == data.nom).first()
    if existing:
        raise HTTPException(status_code=400, detail="Cette catégorie existe déjà")
    cat = CategorieMenu(**data.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


# ──────────────── Items ────────────────

@router.get("/", response_model=List[MenuItemDetail])
def list_menu(categorie_id: int = None, db: Session = Depends(get_db)):
    """
    Liste complète du menu à la carte.
    BPMN : 'Le restaurant possède plusieurs menus à la carte diffusés sur le site web et Facebook.'
    Filtre optionnel par catégorie.
    """
    query = db.query(MenuItem).filter(MenuItem.disponible == True)
    if categorie_id:
        query = query.filter(MenuItem.categorie_id == categorie_id)
    return query.all()


@router.get("/all", response_model=List[MenuItemDetail])
def list_all_menu(db: Session = Depends(get_db)):
    """Liste complète du menu (y compris plats indisponibles). Pour l'admin."""
    return db.query(MenuItem).all()


@router.post("/items", response_model=MenuItemResponse, status_code=201)
def create_menu_item(data: MenuItemCreate, db: Session = Depends(get_db)):
    """Ajouter un plat au menu."""
    cat = db.query(CategorieMenu).filter(CategorieMenu.id == data.categorie_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Catégorie introuvable")

    item = MenuItem(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/items/{item_id}", response_model=MenuItemDetail)
def get_menu_item(item_id: int, db: Session = Depends(get_db)):
    """Détail d'un plat."""
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Plat introuvable")
    return item


@router.put("/items/{item_id}/toggle")
def toggle_availability(item_id: int, db: Session = Depends(get_db)):
    """Activer/désactiver la disponibilité d'un plat."""
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Plat introuvable")
    item.disponible = not item.disponible
    db.commit()
    db.refresh(item)
    return {"id": item.id, "nom": item.nom, "disponible": item.disponible}


# ──────────────── Tarifs Chambres (pour Facebook) ────────────────

@router.get("/pricing", response_model=List[TarifChambreResponse])
def get_room_pricing():
    """
    Tarifs des chambres d'hôtel.
    BPMN : 'La page Facebook répond directement aux demandes des clients sur le tarif des chambres.'
    """
    return [
        TarifChambreResponse(categorie="Standard", tarif=80.0, description="Chambre Standard confortable"),
        TarifChambreResponse(categorie="Suite Senior", tarif=150.0, description="Suite Senior avec salon séparé"),
        TarifChambreResponse(categorie="Suite Prestige", tarif=250.0, description="Suite Prestige avec terrasse privée"),
    ]
