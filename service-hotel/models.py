"""
Service Hôtel - Modèles SQLAlchemy
Entités : Chambre, Client, Reservation, Facture
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from database import Base


class CategorieEnum(str, enum.Enum):
    STANDARD = "Standard"
    SUITE_SENIOR = "Suite Senior"
    SUITE_PRESTIGE = "Suite Prestige"


class StatutChambreEnum(str, enum.Enum):
    PROPRE = "propre"
    OCCUPEE = "occupée"
    SALE = "sale"


class StatutReservationEnum(str, enum.Enum):
    EN_ATTENTE = "en_attente"
    CONFIRMEE = "confirmée"
    EN_COURS = "en_cours"
    TERMINEE = "terminée"
    ANNULEE = "annulée"


class StatutPaiementEnum(str, enum.Enum):
    EN_ATTENTE = "en_attente"
    PAYEE = "payée"
    ANNULEE = "annulée"


class Chambre(Base):
    __tablename__ = "chambres"

    id = Column(Integer, primary_key=True, index=True)
    numero = Column(String(10), unique=True, nullable=False)
    categorie = Column(String(20), nullable=False)
    tarif = Column(Float, nullable=False)
    statut = Column(String(20), default=StatutChambreEnum.PROPRE.value)
    description = Column(Text, default="")

    reservations = relationship("Reservation", back_populates="chambre")


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), nullable=False)
    prenom = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, nullable=False)
    telephone = Column(String(20), default="")
    piece_identite = Column(String(500), default="")
    date_creation = Column(DateTime, default=datetime.utcnow)

    reservations = relationship("Reservation", back_populates="client")


class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    chambre_id = Column(Integer, ForeignKey("chambres.id"), nullable=False)
    date_arrivee = Column(DateTime, nullable=False)
    date_depart = Column(DateTime, nullable=False)
    statut = Column(String(20), default=StatutReservationEnum.EN_ATTENTE.value)
    date_creation = Column(DateTime, default=datetime.utcnow)

    client = relationship("Client", back_populates="reservations")
    chambre = relationship("Chambre", back_populates="reservations")
    facture = relationship("Facture", back_populates="reservation", uselist=False)


class Facture(Base):
    __tablename__ = "factures"

    id = Column(Integer, primary_key=True, index=True)
    reservation_id = Column(Integer, ForeignKey("reservations.id"), unique=True, nullable=False)
    montant_chambre = Column(Float, nullable=False)
    montant_restaurant = Column(Float, default=0.0)
    total = Column(Float, nullable=False)
    date_emission = Column(DateTime, default=datetime.utcnow)
    statut_paiement = Column(String(20), default=StatutPaiementEnum.EN_ATTENTE.value)

    reservation = relationship("Reservation", back_populates="facture")
