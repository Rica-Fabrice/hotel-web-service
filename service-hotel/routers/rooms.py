"""
Service Hôtel - Router Chambres
Gestion des chambres : liste, disponibilité, détails, mise à jour statut
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Chambre, StatutChambreEnum
from schemas import ChambreResponse, ChambreCreate, ChambreUpdateStatut

router = APIRouter(prefix="/rooms", tags=["Chambres"])


@router.get("/", response_model=List[ChambreResponse])
def list_rooms(db: Session = Depends(get_db)):
    """Liste toutes les chambres avec leur statut."""
    return db.query(Chambre).all()


@router.get("/available", response_model=List[ChambreResponse])
def list_available_rooms(categorie: str = None, db: Session = Depends(get_db)):
    """
    Liste les chambres disponibles ET propres.
    Correspond au Gateway BPMN : 'Chambre propre ?'
    Filtre optionnel par catégorie.
    """
    query = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.PROPRE.value)
    if categorie:
        query = query.filter(Chambre.categorie == categorie)
    return query.all()


@router.get("/{room_id}", response_model=ChambreResponse)
def get_room(room_id: int, db: Session = Depends(get_db)):
    """Détail d'une chambre par ID."""
    room = db.query(Chambre).filter(Chambre.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Chambre introuvable")
    return room


@router.post("/", response_model=ChambreResponse, status_code=201)
def create_room(room_data: ChambreCreate, db: Session = Depends(get_db)):
    """Créer une nouvelle chambre."""
    existing = db.query(Chambre).filter(Chambre.numero == room_data.numero).first()
    if existing:
        raise HTTPException(status_code=400, detail="Ce numéro de chambre existe déjà")
    room = Chambre(**room_data.model_dump(), statut=StatutChambreEnum.PROPRE.value)
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


@router.put("/{room_id}/status", response_model=ChambreResponse)
def update_room_status(room_id: int, status_update: ChambreUpdateStatut, db: Session = Depends(get_db)):
    """
    Mettre à jour le statut d'une chambre.
    Utilisé par le service inventaire pour notifier qu'une chambre est propre.
    """
    room = db.query(Chambre).filter(Chambre.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Chambre introuvable")
    
    valid_statuts = [s.value for s in StatutChambreEnum]
    if status_update.statut not in valid_statuts:
        raise HTTPException(
            status_code=400,
            detail=f"Statut invalide. Valeurs possibles : {valid_statuts}"
        )
    
    room.statut = status_update.statut
    db.commit()
    db.refresh(room)
    return room


@router.get("/stats/count")
def count_rooms_by_status(db: Session = Depends(get_db)):
    """Nombre de chambres par statut (pour le tableau de bord)."""
    total = db.query(Chambre).count()
    propres = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.PROPRE.value).count()
    occupees = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.OCCUPEE.value).count()
    sales = db.query(Chambre).filter(Chambre.statut == StatutChambreEnum.SALE.value).count()
    return {
        "total": total,
        "propres": propres,
        "occupees": occupees,
        "sales": sales,
    }
