# 🏨 Système SOA Hôtel & Restaurant

Projet basé sur l'architecture **SOA (Service Oriented Architecture)** avec 3 microservices FastAPI correspondant au diagramme BPMN du workflow hôtelier.

## 📐 Architecture

```
┌─────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│  Service Hôtel  │────▶│ Service Inventaire   │     │ Service Restaurant  │
│    (Port 8001)  │◀────│    (Port 8002)       │     │    (Port 8003)      │
│                 │     │                     │     │                     │
│ • Chambres      │     │ • Stock articles    │     │ • Menu à la carte   │
│ • Clients       │     │ • Ménage            │     │ • Commandes         │
│ • Réservations  │     │ • Mouvements stock  │     │ • Transfert notes   │
│ • Factures      │     │                     │     │                     │
└─────────────────┘     └─────────────────────┘     └─────────────────────┘
        ▲                                                     │
        │                                                     │
        └─────────────── Transfert facture restaurant ◀───────┘
```

## 🛠️ Prérequis

- **Python 3.10+** : [python.org](https://python.org)
- **Node.js 18+** : [nodejs.org](https://nodejs.org) (pour le frontend)

## 🚀 Démarrage rapide

### Option 1 : Script automatique (Windows)

```powershell
cd d:\Rica\web-service
.\start.ps1
```

### Option 2 : Lancement manuel

```bash
# Terminal 1 — Service Hôtel
cd service-hotel
pip install -r requirements.txt
python -m uvicorn main:app --port 8001 --reload

# Terminal 2 — Service Inventaire
cd service-inventaire
pip install -r requirements.txt
python -m uvicorn main:app --port 8002 --reload

# Terminal 3 — Service Restaurant
cd service-restaurant
pip install -r requirements.txt
python -m uvicorn main:app --port 8003 --reload

# Terminal 4 — Frontend (optionnel)
cd frontend
npm install
npm run dev
```

## 📋 Documentation API (Swagger)

| Service | URL | Port |
|---|---|---|
| 🏨 Hôtel | [http://localhost:8001/docs](http://localhost:8001/docs) | 8001 |
| 📦 Inventaire | [http://localhost:8002/docs](http://localhost:8002/docs) | 8002 |
| 🍽️ Restaurant | [http://localhost:8003/docs](http://localhost:8003/docs) | 8003 |

## 📊 Correspondance BPMN

| Pool BPMN | Service | Fonctionnalités |
|---|---|---|
| **Réception** | service-hotel | Vérifier disponibilité/propreté, enregistrer client, émettre facture, encaisser |
| **Femmes de ménage** | service-inventaire | Nettoyage, préparation kit 4 articles, notifier propreté, gérer stock |
| **Restaurant** | service-restaurant | Prendre commande, transmettre note, paiement direct |
| **Comptabilité** | service-inventaire + service-hotel | Clôturer journée, vérifier stocks, tableau de bord |

## 🔄 Flux inter-services (SOA)

1. **Réservation** : Client → Service Hôtel → Service Inventaire (consommation stock)
2. **Check-out** : Service Hôtel → Service Inventaire (déclenche nettoyage)
3. **Ménage terminé** : Service Inventaire → Service Hôtel (chambre propre)
4. **Commande restaurant** : Service Restaurant → Service Hôtel (ajout facture)

## 📦 Données de test (Seed)

### Chambres
- **Standard** (×5) : 80€/nuit (n°101-105)
- **Suite Senior** (×3) : 150€/nuit (n°201-203)
- **Suite Prestige** (×2) : 250€/nuit (n°301-302)

### Stock initial
- Gel douche : 50 unités
- Papier hygiénique : 50 unités
- Pantoufle : 50 unités
- Brosse à dent : 50 unités

### Menu restaurant
4 catégories, 13 plats (Entrées, Plats, Desserts, Boissons)

## 🧪 Test du workflow complet

```bash
# 1. Voir les chambres disponibles
curl http://localhost:8001/rooms/available

# 2. Créer un client
curl -X POST http://localhost:8001/clients \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test","prenom":"User","email":"test@test.com","piece_identite":"CNI-999"}'

# 3. Réserver une chambre
curl -X POST http://localhost:8001/reservations \
  -H "Content-Type: application/json" \
  -d '{"client_id":1,"chambre_id":1,"date_arrivee":"2026-04-15","date_depart":"2026-04-17"}'

# 4. Commander au restaurant
curl -X POST http://localhost:8003/orders \
  -H "Content-Type: application/json" \
  -d '{"reservation_id":1,"items":[{"menu_item_id":4,"quantite":1}]}'

# 5. Transférer la note restaurant à la facture chambre
curl -X PUT http://localhost:8003/orders/1/transfer \
  -H "Content-Type: application/json" \
  -d '{"facture_id":1}'

# 6. Payer la facture
curl -X PUT http://localhost:8001/invoices/1/pay

# 7. Check-out (déclenche le nettoyage)
curl -X PUT http://localhost:8001/reservations/1/checkout

# 8. Terminer le ménage (notifie la réception)
curl -X PUT http://localhost:8002/menage/1/complete

# 9. Vérifier le stock
curl http://localhost:8002/stock

# 10. Tableau de bord
curl http://localhost:8001/dashboard
```

## 📁 Structure du projet

```
web-service/
├── service-hotel/           # Port 8001
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── routers/
│   │   ├── rooms.py
│   │   ├── clients.py
│   │   ├── reservations.py
│   │   └── invoices.py
│   ├── services/
│   │   └── cross_service.py
│   └── requirements.txt
│
├── service-inventaire/      # Port 8002
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── routers/
│   │   ├── stock.py
│   │   └── menage.py
│   └── requirements.txt
│
├── service-restaurant/      # Port 8003
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── routers/
│   │   ├── menu.py
│   │   └── orders.py
│   └── requirements.txt
│
├── frontend/                # Port 5173
├── start.ps1                # Script de démarrage
└── README.md
```

## 👨‍💻 Technologie

- **FastAPI** — Framework Python pour API REST haute performance
- **SQLAlchemy** — ORM pour la connexion base de données
- **SQLite** — Base de données embarquée (zéro configuration)
- **Pydantic** — Validation des données entrée/sortie
- **httpx** — Communication HTTP asynchrone entre services
- **React + Vite** — Frontend SPA moderne
