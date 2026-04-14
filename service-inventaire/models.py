"""
Service Inventaire - Modèles SQLAlchemy
Entités : Article, Menage, MouvementStock
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from database import Base


class StatutMenageEnum(str, enum.Enum):
    EN_COURS = "en_cours"
    TERMINE = "terminé"


class TypeMouvementEnum(str, enum.Enum):
    ENTREE = "entrée"
    SORTIE = "sortie"


class Article(Base):
    __tablename__ = "articles"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), unique=True, nullable=False)
    description = Column(String(500), default="")
    quantite_stock = Column(Integer, nullable=False, default=0)
    seuil_alerte = Column(Integer, default=10)

    mouvements = relationship("MouvementStock", back_populates="article")


class Menage(Base):
    __tablename__ = "menages"

    id = Column(Integer, primary_key=True, index=True)
    chambre_id = Column(Integer, nullable=False)
    date_menage = Column(DateTime, default=datetime.utcnow)
    effectue_par = Column(String(100), default="Femme de ménage")
    statut = Column(String(20), default=StatutMenageEnum.EN_COURS.value)
    notifie_reception = Column(Boolean, default=False)


class MouvementStock(Base):
    __tablename__ = "mouvements_stock"

    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=False)
    quantite = Column(Integer, nullable=False)
    type = Column(String(20), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    motif = Column(String(500), default="")

    article = relationship("Article", back_populates="mouvements")
