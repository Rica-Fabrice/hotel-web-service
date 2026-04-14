"""
Service Hôtel - Router Clients
Enregistrement et gestion des clients (avec pièce d'identité).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Client
from schemas import ClientCreate, ClientResponse

router = APIRouter(prefix="/clients", tags=["Clients"])


@router.get("/", response_model=List[ClientResponse])
def list_clients(db: Session = Depends(get_db)):
    """Liste tous les clients enregistrés."""
    return db.query(Client).all()


@router.get("/{client_id}", response_model=ClientResponse)
def get_client(client_id: int, db: Session = Depends(get_db)):
    """Détail d'un client."""
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client introuvable")
    return client


@router.post("/", response_model=ClientResponse, status_code=201)
def create_client(client_data: ClientCreate, db: Session = Depends(get_db)):
    """
    Enregistrer un nouveau client.
    La pièce d'identité est obligatoire dans le processus BPMN.
    """
    existing = db.query(Client).filter(Client.email == client_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Un client avec cet email existe déjà")
    
    if not client_data.piece_identite:
        raise HTTPException(
            status_code=400,
            detail="La pièce d'identité est obligatoire pour la réservation"
        )
    
    client = Client(**client_data.model_dump())
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


@router.put("/{client_id}", response_model=ClientResponse)
def update_client(client_id: int, client_data: ClientCreate, db: Session = Depends(get_db)):
    """Mettre à jour les informations d'un client."""
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client introuvable")
    
    for key, value in client_data.model_dump().items():
        setattr(client, key, value)
    
    db.commit()
    db.refresh(client)
    return client
