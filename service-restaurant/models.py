"""
Service Restaurant - Modèles SQLAlchemy
Entités : CategorieMenu, MenuItem, Commande, CommandeItem
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from database import Base


class StatutCommandeEnum(str, enum.Enum):
    EN_ATTENTE = "en_attente"
    EN_PREPARATION = "en_préparation"
    SERVIE = "servie"
    PAYEE = "payée"
    TRANSFEREE = "transférée"


class CategorieMenu(Base):
    __tablename__ = "categories_menu"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), unique=True, nullable=False)
    description = Column(Text, default="")

    items = relationship("MenuItem", back_populates="categorie")


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)
    categorie_id = Column(Integer, ForeignKey("categories_menu.id"), nullable=False)
    nom = Column(String(200), nullable=False)
    description = Column(Text, default="")
    prix = Column(Float, nullable=False)
    disponible = Column(Boolean, default=True)
    image_url = Column(String(500), default="")

    categorie = relationship("CategorieMenu", back_populates="items")
    commande_items = relationship("CommandeItem", back_populates="menu_item")


class Commande(Base):
    __tablename__ = "commandes"

    id = Column(Integer, primary_key=True, index=True)
    reservation_id = Column(Integer, nullable=True)  # Lien optionnel avec la chambre
    table_numero = Column(String(10), default="")
    statut = Column(String(20), default=StatutCommandeEnum.EN_ATTENTE.value)
    total = Column(Float, default=0.0)
    date_commande = Column(DateTime, default=datetime.utcnow)
    note = Column(Text, default="")

    items = relationship("CommandeItem", back_populates="commande")


class CommandeItem(Base):
    __tablename__ = "commande_items"

    id = Column(Integer, primary_key=True, index=True)
    commande_id = Column(Integer, ForeignKey("commandes.id"), nullable=False)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id"), nullable=False)
    quantite = Column(Integer, default=1)
    prix_unitaire = Column(Float, nullable=False)

    commande = relationship("Commande", back_populates="items")
    menu_item = relationship("MenuItem", back_populates="commande_items")
