"""
Service Hôtel - Router Factures
Émission, paiement, ajout montant restaurant, rapport quotidien.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta

from database import get_db
from models import Facture, Reservation, StatutPaiementEnum
from schemas import FactureResponse, FactureCreate, FactureAddRestaurant

router = APIRouter(prefix="/invoices", tags=["Factures"])


@router.get("/", response_model=List[FactureResponse])
def list_invoices(db: Session = Depends(get_db)):
    """Liste toutes les factures."""
    return db.query(Facture).order_by(Facture.date_emission.desc()).all()


@router.get("/daily")
def daily_report(date: str = None, db: Session = Depends(get_db)):
    """
    Rapport quotidien des factures (pour le comptable).
    BPMN : 'Clôturer la journée et vérifier stocks'
    """
    if date:
        try:
            target_date = datetime.strptime(date, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(status_code=400, detail="Format de date invalide (YYYY-MM-DD)")
    else:
        target_date = datetime.utcnow()

    start = target_date.replace(hour=0, minute=0, second=0, microsecond=0)
    end = start + timedelta(days=1)

    factures = db.query(Facture).filter(
        Facture.date_emission >= start,
        Facture.date_emission < end,
    ).all()

    total_ca = sum(f.total for f in factures)
    total_chambre = sum(f.montant_chambre for f in factures)
    total_restaurant = sum(f.montant_restaurant for f in factures)
    payees = sum(1 for f in factures if f.statut_paiement == StatutPaiementEnum.PAYEE.value)
    en_attente = sum(1 for f in factures if f.statut_paiement == StatutPaiementEnum.EN_ATTENTE.value)

    return {
        "date": start.strftime("%Y-%m-%d"),
        "nombre_factures": len(factures),
        "ca_total": total_ca,
        "ca_chambre": total_chambre,
        "ca_restaurant": total_restaurant,
        "factures_payees": payees,
        "factures_en_attente": en_attente,
        "factures": [FactureResponse.model_validate(f) for f in factures],
    }


@router.get("/{invoice_id}", response_model=FactureResponse)
def get_invoice(invoice_id: int, db: Session = Depends(get_db)):
    """Détail d'une facture."""
    facture = db.query(Facture).filter(Facture.id == invoice_id).first()
    if not facture:
        raise HTTPException(status_code=404, detail="Facture introuvable")
    return facture


@router.put("/{invoice_id}/pay", response_model=FactureResponse)
def pay_invoice(invoice_id: int, db: Session = Depends(get_db)):
    """
    Encaisser le paiement d'une facture.
    BPMN : 'Encaisser paiement'
    """
    facture = db.query(Facture).filter(Facture.id == invoice_id).first()
    if not facture:
        raise HTTPException(status_code=404, detail="Facture introuvable")
    if facture.statut_paiement == StatutPaiementEnum.PAYEE.value:
        raise HTTPException(status_code=400, detail="Facture déjà payée")

    facture.statut_paiement = StatutPaiementEnum.PAYEE.value
    db.commit()
    db.refresh(facture)
    return facture


@router.put("/{invoice_id}/add-restaurant", response_model=FactureResponse)
def add_restaurant_amount(
    invoice_id: int,
    data: FactureAddRestaurant,
    db: Session = Depends(get_db),
):
    """
    Ajouter le montant restaurant à la facture de la chambre.
    BPMN : 'Transmettre note' → transfert du lieu de paiement.
    Appelé par le service restaurant.
    """
    facture = db.query(Facture).filter(Facture.id == invoice_id).first()
    if not facture:
        raise HTTPException(status_code=404, detail="Facture introuvable")
    if facture.statut_paiement == StatutPaiementEnum.PAYEE.value:
        raise HTTPException(status_code=400, detail="Impossible de modifier une facture payée")

    facture.montant_restaurant += data.montant_restaurant
    facture.total = facture.montant_chambre + facture.montant_restaurant
    db.commit()
    db.refresh(facture)
    return facture
