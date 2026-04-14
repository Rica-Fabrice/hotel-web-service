"""
Service Hôtel - Router Réservations
Workflow complet : création, check-in, check-out.
Communication inter-services avec le Service Inventaire.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from database import get_db
from models import Reservation, Chambre, Client, Facture
from models import StatutChambreEnum, StatutReservationEnum, StatutPaiementEnum
from schemas import ReservationCreate, ReservationResponse, ReservationDetail
from services.cross_service import notify_stock_consumption, trigger_cleaning

router = APIRouter(prefix="/reservations", tags=["Réservations"])


@router.get("/", response_model=List[ReservationResponse])
def list_reservations(statut: str = None, db: Session = Depends(get_db)):
    """Liste toutes les réservations, filtre optionnel par statut."""
    query = db.query(Reservation)
    if statut:
        query = query.filter(Reservation.statut == statut)
    return query.order_by(Reservation.date_creation.desc()).all()


@router.get("/{reservation_id}", response_model=ReservationDetail)
def get_reservation(reservation_id: int, db: Session = Depends(get_db)):
    """Détail complet d'une réservation avec client, chambre et facture."""
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Réservation introuvable")
    return reservation


@router.post("/", response_model=ReservationResponse, status_code=201)
async def create_reservation(data: ReservationCreate, db: Session = Depends(get_db)):
    """
    Créer une réservation (workflow BPMN complet) :
    1. Vérifier la disponibilité et propreté de la chambre
    2. Vérifier que le client existe et a une pièce d'identité
    3. Réserver la chambre → statut 'occupée'
    4. Notifier le service inventaire (consommation articles)
    5. Créer automatiquement la facture
    """
    # 1. Vérifier la chambre (Gateway BPMN : "Chambre propre ?")
    chambre = db.query(Chambre).filter(Chambre.id == data.chambre_id).first()
    if not chambre:
        raise HTTPException(status_code=404, detail="Chambre introuvable")
    if chambre.statut != StatutChambreEnum.PROPRE.value:
        raise HTTPException(
            status_code=400,
            detail=f"La chambre {chambre.numero} n'est pas disponible (statut : {chambre.statut})"
        )

    # 2. Vérifier le client
    client = db.query(Client).filter(Client.id == data.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client introuvable")
    if not client.piece_identite:
        raise HTTPException(
            status_code=400,
            detail="Le client doit fournir une pièce d'identité"
        )

    # 3. Valider les dates
    if data.date_arrivee >= data.date_depart:
        raise HTTPException(
            status_code=400,
            detail="La date de départ doit être après la date d'arrivée"
        )

    # 4. Créer la réservation
    nuits = (data.date_depart - data.date_arrivee).days
    reservation = Reservation(
        client_id=data.client_id,
        chambre_id=data.chambre_id,
        date_arrivee=data.date_arrivee,
        date_depart=data.date_depart,
        statut=StatutReservationEnum.CONFIRMEE.value,
    )
    db.add(reservation)

    # 5. Occuper la chambre
    chambre.statut = StatutChambreEnum.OCCUPEE.value

    db.commit()
    db.refresh(reservation)

    # 6. Créer la facture automatiquement
    montant = nuits * chambre.tarif
    facture = Facture(
        reservation_id=reservation.id,
        montant_chambre=montant,
        montant_restaurant=0.0,
        total=montant,
        statut_paiement=StatutPaiementEnum.EN_ATTENTE.value,
    )
    db.add(facture)
    db.commit()

    # 7. Notifier le service inventaire (consommation des 4 articles)
    await notify_stock_consumption(chambre.id)

    return reservation


@router.put("/{reservation_id}/checkin", response_model=ReservationResponse)
def checkin(reservation_id: int, db: Session = Depends(get_db)):
    """Enregistrer l'arrivée du client (check-in)."""
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Réservation introuvable")
    if reservation.statut != StatutReservationEnum.CONFIRMEE.value:
        raise HTTPException(status_code=400, detail="La réservation n'est pas confirmée")

    reservation.statut = StatutReservationEnum.EN_COURS.value
    db.commit()
    db.refresh(reservation)
    return reservation


@router.put("/{reservation_id}/checkout", response_model=ReservationResponse)
async def checkout(reservation_id: int, db: Session = Depends(get_db)):
    """
    Check-out du client :
    1. Terminer la réservation
    2. Marquer la chambre comme 'sale'
    3. Déclencher le nettoyage via le service inventaire
    """
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Réservation introuvable")
    if reservation.statut not in [StatutReservationEnum.EN_COURS.value, StatutReservationEnum.CONFIRMEE.value]:
        raise HTTPException(status_code=400, detail="La réservation n'est pas en cours")

    # Vérifier que la facture est payée
    facture = db.query(Facture).filter(Facture.reservation_id == reservation_id).first()
    if facture and facture.statut_paiement != StatutPaiementEnum.PAYEE.value:
        raise HTTPException(
            status_code=400,
            detail="La facture doit être payée avant le check-out"
        )

    # Terminer la réservation
    reservation.statut = StatutReservationEnum.TERMINEE.value

    # Marquer la chambre comme sale
    chambre = db.query(Chambre).filter(Chambre.id == reservation.chambre_id).first()
    chambre.statut = StatutChambreEnum.SALE.value

    db.commit()
    db.refresh(reservation)

    # Déclencher le nettoyage (appel au service inventaire)
    await trigger_cleaning(chambre.id)

    return reservation
