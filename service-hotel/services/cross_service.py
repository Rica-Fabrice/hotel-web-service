"""
Service Hôtel - Communication Inter-Services (SOA)
Appels HTTP vers les autres microservices.
"""
import httpx
import logging

logger = logging.getLogger(__name__)

SERVICE_INVENTAIRE_URL = "http://localhost:8002"
SERVICE_RESTAURANT_URL = "http://localhost:8003"


async def notify_stock_consumption(chambre_id: int):
    """
    Notifier le service inventaire qu'une chambre a été réservée.
    → Décrémente le stock des 4 articles (gel douche, papier hygiénique, pantoufle, brosse à dent).
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{SERVICE_INVENTAIRE_URL}/stock/consume",
                json={"chambre_id": chambre_id},
            )
            if response.status_code == 200:
                logger.info(f"Stock consommé pour la chambre {chambre_id}")
            else:
                logger.warning(f"Erreur consommation stock : {response.text}")
    except httpx.RequestError as e:
        logger.error(f"Service Inventaire inaccessible : {e}")


async def trigger_cleaning(chambre_id: int):
    """
    Déclencher le nettoyage via le service inventaire après le check-out.
    BPMN : Signal de nettoyage → Nettoyage et préparation Kit (4 articles)
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{SERVICE_INVENTAIRE_URL}/menage",
                json={"chambre_id": chambre_id, "effectue_par": "Femme de ménage"},
            )
            if response.status_code == 201:
                logger.info(f"Nettoyage déclenché pour la chambre {chambre_id}")
            else:
                logger.warning(f"Erreur déclenchement nettoyage : {response.text}")
    except httpx.RequestError as e:
        logger.error(f"Service Inventaire inaccessible : {e}")


async def get_stock_dashboard():
    """Récupérer le tableau de bord stock depuis le service inventaire."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{SERVICE_INVENTAIRE_URL}/stock/dashboard")
            if response.status_code == 200:
                return response.json()
    except httpx.RequestError as e:
        logger.error(f"Service Inventaire inaccessible : {e}")
    return None
