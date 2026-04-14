"""
Service Restaurant — Router Commandes
Prise de commande, transfert de note vers la facture chambre.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
import httpx
import logging

from database import get_db
from models import Commande, CommandeItem, MenuItem, StatutCommandeEnum
from schemas import CommandeCreate, CommandeResponse, CommandeDetail, CommandeTransfer

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/orders", tags=["Commandes"])

SERVICE_HOTEL_URL = "http://localhost:8001"


@router.get("/", response_model=List[CommandeResponse])
def list_orders(statut: str = None, db: Session = Depends(get_db)):
    """Liste toutes les commandes, filtre optionnel par statut."""
    query = db.query(Commande)
    if statut:
        query = query.filter(Commande.statut == statut)
    return query.order_by(Commande.date_commande.desc()).all()


@router.get("/daily")
def daily_orders(db: Session = Depends(get_db)):
    """Commandes du jour."""
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = today + timedelta(days=1)

    commandes = db.query(Commande).filter(
        Commande.date_commande >= today,
        Commande.date_commande < tomorrow,
    ).all()

    total_ca = sum(c.total for c in commandes)
    return {
        "date": today.strftime("%Y-%m-%d"),
        "nombre_commandes": len(commandes),
        "ca_total": total_ca,
        "commandes": [CommandeResponse.model_validate(c) for c in commandes],
    }


@router.get("/{order_id}", response_model=CommandeDetail)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Détail complet d'une commande."""
    commande = db.query(Commande).filter(Commande.id == order_id).first()
    if not commande:
        raise HTTPException(status_code=404, detail="Commande introuvable")
    return commande


@router.post("/", response_model=CommandeResponse, status_code=201)
def create_order(data: CommandeCreate, db: Session = Depends(get_db)):
    """
    Créer une commande restaurant.
    BPMN : 'Prendre commande repas'
    Le client peut commander depuis le restaurant (avec ou sans chambre).
    """
    if not data.items:
        raise HTTPException(status_code=400, detail="La commande doit contenir au moins un article")

    # Créer la commande
    commande = Commande(
        reservation_id=data.reservation_id,
        table_numero=data.table_numero,
        statut=StatutCommandeEnum.EN_ATTENTE.value,
        note=data.note,
    )
    db.add(commande)
    db.flush()

    total = 0.0
    for item_data in data.items:
        menu_item = db.query(MenuItem).filter(MenuItem.id == item_data.menu_item_id).first()
        if not menu_item:
            raise HTTPException(
                status_code=404,
                detail=f"Plat ID {item_data.menu_item_id} introuvable"
            )
        if not menu_item.disponible:
            raise HTTPException(
                status_code=400,
                detail=f"Le plat '{menu_item.nom}' n'est pas disponible"
            )

        commande_item = CommandeItem(
            commande_id=commande.id,
            menu_item_id=menu_item.id,
            quantite=item_data.quantite,
            prix_unitaire=menu_item.prix,
        )
        db.add(commande_item)
        total += menu_item.prix * item_data.quantite

    commande.total = total
    db.commit()
    db.refresh(commande)
    return commande


@router.put("/{order_id}/status")
def update_order_status(order_id: int, statut: str, db: Session = Depends(get_db)):
    """Mettre à jour le statut d'une commande."""
    commande = db.query(Commande).filter(Commande.id == order_id).first()
    if not commande:
        raise HTTPException(status_code=404, detail="Commande introuvable")

    valid = [s.value for s in StatutCommandeEnum]
    if statut not in valid:
        raise HTTPException(status_code=400, detail=f"Statut invalide. Valeurs : {valid}")

    commande.statut = statut
    db.commit()
    return {"id": commande.id, "statut": commande.statut}


@router.put("/{order_id}/transfer", response_model=CommandeResponse)
async def transfer_to_room(order_id: int, data: CommandeTransfer, db: Session = Depends(get_db)):
    """
    Transmettre la note du restaurant à la facture de la chambre.
    BPMN : 'Transmettre note' → Le client peut additionner la facture avec la chambre.
    'Cette somme appartient au restaurant mais on transfère tout simplement le lieu de paiement.'
    """
    commande = db.query(Commande).filter(Commande.id == order_id).first()
    if not commande:
        raise HTTPException(status_code=404, detail="Commande introuvable")
    if commande.statut == StatutCommandeEnum.TRANSFEREE.value:
        raise HTTPException(status_code=400, detail="Cette commande a déjà été transférée")

    # Appeler le service hôtel pour ajouter le montant restaurant à la facture
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.put(
                f"{SERVICE_HOTEL_URL}/invoices/{data.facture_id}/add-restaurant",
                json={"montant_restaurant": commande.total},
            )
            if response.status_code == 200:
                commande.statut = StatutCommandeEnum.TRANSFEREE.value
                db.commit()
                db.refresh(commande)
                logger.info(f"[OK] Commande {order_id} transferee a la facture {data.facture_id}")
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"Erreur transfert vers la facture : {response.text}"
                )
    except httpx.RequestError as e:
        raise HTTPException(
            status_code=503,
            detail=f"Service Hôtel inaccessible : {str(e)}"
        )

    return commande


@router.put("/{order_id}/pay", response_model=CommandeResponse)
def pay_order_direct(order_id: int, db: Session = Depends(get_db)):
    """
    Paiement direct au restaurant (sans transfert à la chambre).
    BPMN : Gateway 'Type de paiement' → 'Paiement direct'
    """
    commande = db.query(Commande).filter(Commande.id == order_id).first()
    if not commande:
        raise HTTPException(status_code=404, detail="Commande introuvable")

    commande.statut = StatutCommandeEnum.PAYEE.value
    db.commit()
    db.refresh(commande)
    return commande
