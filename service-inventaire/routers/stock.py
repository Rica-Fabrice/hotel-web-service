"""
Service Inventaire - Router Stock
Gestion du stock des articles (gel douche, papier hygiénique, pantoufle, brosse à dent).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta

from database import get_db
from models import Article, MouvementStock, TypeMouvementEnum
from schemas import ArticleResponse, StockUpdate, StockConsume, MouvementResponse

router = APIRouter(prefix="/stock", tags=["Stock"])

# Les 4 articles obligatoires par chambre (BPMN)
ARTICLES_CHAMBRE = ["Gel douche", "Papier hygiénique", "Pantoufle", "Brosse à dent"]


@router.get("/", response_model=List[ArticleResponse])
def list_stock(db: Session = Depends(get_db)):
    """État du stock de tous les articles."""
    return db.query(Article).all()


@router.get("/{article_id}", response_model=ArticleResponse)
def get_article(article_id: int, db: Session = Depends(get_db)):
    """Détail d'un article."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article introuvable")
    return article


@router.put("/{article_id}", response_model=ArticleResponse)
def update_stock(article_id: int, data: StockUpdate, db: Session = Depends(get_db)):
    """
    Mettre à jour le stock d'un article (entrée ou sortie).
    Quantité positive = entrée, négative = sortie.
    """
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article introuvable")

    if article.quantite_stock + data.quantite < 0:
        raise HTTPException(status_code=400, detail="Stock insuffisant")

    # Enregistrer le mouvement
    mouvement = MouvementStock(
        article_id=article_id,
        quantite=abs(data.quantite),
        type=TypeMouvementEnum.ENTREE.value if data.quantite > 0 else TypeMouvementEnum.SORTIE.value,
        motif=data.motif,
    )
    db.add(mouvement)

    article.quantite_stock += data.quantite
    db.commit()
    db.refresh(article)
    return article


@router.post("/consume")
def consume_stock(data: StockConsume, db: Session = Depends(get_db)):
    """
    Consommer les 4 articles pour une chambre lors d'une réservation.
    BPMN : 'À chaque vente d'une nuitée corresponde la consommation des articles.'
    Appelé par le Service Hôtel lors d'une réservation.
    """
    results = []
    for nom_article in ARTICLES_CHAMBRE:
        article = db.query(Article).filter(Article.nom == nom_article).first()
        if not article:
            results.append({"article": nom_article, "status": "introuvable"})
            continue

        if article.quantite_stock < 1:
            results.append({"article": nom_article, "status": "stock insuffisant"})
            continue

        # Décrémenter le stock
        article.quantite_stock -= 1

        # Enregistrer le mouvement
        mouvement = MouvementStock(
            article_id=article.id,
            quantite=1,
            type=TypeMouvementEnum.SORTIE.value,
            motif=f"Consommation chambre ID {data.chambre_id}",
        )
        db.add(mouvement)
        results.append({"article": nom_article, "status": "consommé", "stock_restant": article.quantite_stock})

    db.commit()
    return {
        "chambre_id": data.chambre_id,
        "articles_consommes": results,
    }


@router.get("/check/availability")
def check_stock_availability(db: Session = Depends(get_db)):
    """
    Vérifier si le stock est suffisant pour préparer des chambres.
    BPMN : Vérification comptable des restes d'articles en stock.
    """
    articles = db.query(Article).all()
    alertes = []
    chambres_possibles = float("inf")

    for article in articles:
        if article.quantite_stock <= article.seuil_alerte:
            alertes.append(f"[ALERTE] {article.nom} : {article.quantite_stock} restants (seuil : {article.seuil_alerte})")
        chambres_possibles = min(chambres_possibles, article.quantite_stock)

    return {
        "chambres_preparables": int(chambres_possibles) if chambres_possibles != float("inf") else 0,
        "alertes": alertes,
        "stock_detail": [ArticleResponse.model_validate(a) for a in articles],
    }


@router.get("/dashboard", response_model=None)
def stock_dashboard(db: Session = Depends(get_db)):
    """
    Tableau de bord comptable du stock.
    BPMN : 'Clôturer la journée et vérifier stocks'
    """
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = today + timedelta(days=1)

    articles = db.query(Article).all()
    alertes = []
    for a in articles:
        if a.quantite_stock <= a.seuil_alerte:
            alertes.append(f"[ALERTE] {a.nom} : seulement {a.quantite_stock} en stock")

    mouvements_jour = db.query(MouvementStock).filter(
        MouvementStock.date >= today,
        MouvementStock.date < tomorrow,
    ).all()

    from models import Menage
    menages_jour = db.query(Menage).filter(
        Menage.date_menage >= today,
        Menage.date_menage < tomorrow,
    ).count()

    return {
        "articles": [ArticleResponse.model_validate(a) for a in articles],
        "alertes": alertes,
        "total_menages_jour": menages_jour,
        "consommation_jour": [MouvementResponse.model_validate(m) for m in mouvements_jour],
    }
