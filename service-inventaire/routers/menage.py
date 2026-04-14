"""
Service Inventaire — Router Ménage
Nettoyage des chambres, remplacement des articles, notification à la réception.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import httpx
import logging

from database import get_db
from models import Menage, Article, MouvementStock, StatutMenageEnum, TypeMouvementEnum
from schemas import MenageCreate, MenageResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/menage", tags=["Ménage"])

SERVICE_HOTEL_URL = "http://localhost:8001"
ARTICLES_CHAMBRE = ["Gel douche", "Papier hygiénique", "Pantoufle", "Brosse à dent"]


@router.get("/", response_model=List[MenageResponse])
def list_menages(statut: str = None, db: Session = Depends(get_db)):
    """Liste tous les ménages, filtre optionnel par statut."""
    query = db.query(Menage)
    if statut:
        query = query.filter(Menage.statut == statut)
    return query.order_by(Menage.date_menage.desc()).all()


@router.get("/history", response_model=List[MenageResponse])
def menage_history(chambre_id: int = None, db: Session = Depends(get_db)):
    """Historique des ménages, filtre optionnel par chambre."""
    query = db.query(Menage)
    if chambre_id:
        query = query.filter(Menage.chambre_id == chambre_id)
    return query.order_by(Menage.date_menage.desc()).all()


@router.post("/", response_model=MenageResponse, status_code=201)
def start_menage(data: MenageCreate, db: Session = Depends(get_db)):
    """
    Démarrer un ménage pour une chambre.
    BPMN : 'Signal de nettoyage' → 'Nettoyage et préparation Kit (4 articles)'
    """
    menage = Menage(
        chambre_id=data.chambre_id,
        effectue_par=data.effectue_par,
        statut=StatutMenageEnum.EN_COURS.value,
        notifie_reception=False,
    )
    db.add(menage)
    db.commit()
    db.refresh(menage)
    return menage


@router.put("/{menage_id}/complete", response_model=MenageResponse)
async def complete_menage(menage_id: int, db: Session = Depends(get_db)):
    """
    Terminer un ménage :
    1. Remplacer les 4 articles dans la chambre (consommation stock)
    2. Notifier la réception que la chambre est propre
    BPMN : 'Notifier propreté à la réception' → Message flow vers Réception
    """
    menage = db.query(Menage).filter(Menage.id == menage_id).first()
    if not menage:
        raise HTTPException(status_code=404, detail="Ménage introuvable")
    if menage.statut == StatutMenageEnum.TERMINE.value:
        raise HTTPException(status_code=400, detail="Ce ménage est déjà terminé")

    # 1. Remplacer les articles (consommer du stock)
    for nom_article in ARTICLES_CHAMBRE:
        article = db.query(Article).filter(Article.nom == nom_article).first()
        if article and article.quantite_stock > 0:
            article.quantite_stock -= 1
            mouvement = MouvementStock(
                article_id=article.id,
                quantite=1,
                type=TypeMouvementEnum.SORTIE.value,
                motif=f"Remplacement ménage chambre ID {menage.chambre_id}",
            )
            db.add(mouvement)

    # 2. Marquer le ménage comme terminé
    menage.statut = StatutMenageEnum.TERMINE.value
    menage.notifie_reception = True
    db.commit()
    db.refresh(menage)

    # 3. Notifier le service hôtel que la chambre est propre
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.put(
                f"{SERVICE_HOTEL_URL}/rooms/{menage.chambre_id}/status",
                json={"statut": "propre"},
            )
            if response.status_code == 200:
                logger.info(f"[OK] Chambre {menage.chambre_id} notifiee comme propre")
            else:
                logger.warning(f"[WARN] Notification echouee : {response.text}")
    except httpx.RequestError as e:
        logger.error(f"[ERR] Service Hotel inaccessible : {e}")

    return menage


@router.get("/pending")
def pending_menages(db: Session = Depends(get_db)):
    """Liste les ménages en cours (chambres à nettoyer)."""
    menages = db.query(Menage).filter(
        Menage.statut == StatutMenageEnum.EN_COURS.value
    ).all()
    return {
        "count": len(menages),
        "menages": [MenageResponse.model_validate(m) for m in menages],
    }
