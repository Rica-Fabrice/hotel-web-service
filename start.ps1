# ============================================================
# Script de démarrage — Système SOA Hôtel & Restaurant
# Lance les 3 microservices FastAPI + le frontend React
# ============================================================

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  🏨 Système SOA Hôtel & Restaurant — Démarrage" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""

$ROOT = $PSScriptRoot

# ──────────────── Vérification Python ────────────────
Write-Host "[1/5] Vérification de Python..." -ForegroundColor Yellow
$pythonCmd = $null
if (Get-Command python -ErrorAction SilentlyContinue) {
    $pythonCmd = "python"
} elseif (Get-Command python3 -ErrorAction SilentlyContinue) {
    $pythonCmd = "python3"
} else {
    Write-Host "❌ Python non trouvé. Installez Python 3.10+ depuis https://python.org" -ForegroundColor Red
    exit 1
}
Write-Host "  ✅ Python trouvé : $pythonCmd" -ForegroundColor Green

# ──────────────── Installation des dépendances ────────────────
Write-Host ""
Write-Host "[2/5] Installation des dépendances Python..." -ForegroundColor Yellow

$services = @("service-hotel", "service-inventaire", "service-restaurant")
foreach ($svc in $services) {
    Write-Host "  📦 $svc..." -ForegroundColor Gray
    & $pythonCmd -m pip install -r "$ROOT\$svc\requirements.txt" --quiet 2>$null
}
Write-Host "  ✅ Dépendances installées" -ForegroundColor Green

# ──────────────── Lancement des services ────────────────
Write-Host ""
Write-Host "[3/5] Lancement des microservices..." -ForegroundColor Yellow

# Service Hôtel (port 8001)
$hotel = Start-Process -FilePath $pythonCmd -ArgumentList "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--reload" -WorkingDirectory "$ROOT\service-hotel" -PassThru -WindowStyle Normal
Write-Host "  🏨 Service Hôtel     → http://localhost:8001/docs" -ForegroundColor Green

# Service Inventaire (port 8002)
$inventaire = Start-Process -FilePath $pythonCmd -ArgumentList "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8002", "--reload" -WorkingDirectory "$ROOT\service-inventaire" -PassThru -WindowStyle Normal
Write-Host "  📦 Service Inventaire → http://localhost:8002/docs" -ForegroundColor Green

# Service Restaurant (port 8003)
$restaurant = Start-Process -FilePath $pythonCmd -ArgumentList "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8003", "--reload" -WorkingDirectory "$ROOT\service-restaurant" -PassThru -WindowStyle Normal
Write-Host "  🍽️  Service Restaurant → http://localhost:8003/docs" -ForegroundColor Green

# ──────────────── Frontend (optionnel) ────────────────
Write-Host ""
if (Test-Path "$ROOT\frontend\package.json") {
    Write-Host "[4/5] Lancement du frontend React..." -ForegroundColor Yellow
    $frontend = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -WorkingDirectory "$ROOT\frontend" -PassThru -WindowStyle Normal
    Write-Host "  🌐 Frontend          → http://localhost:5173" -ForegroundColor Green
} else {
    Write-Host "[4/5] Frontend non trouvé (sera créé ultérieurement)" -ForegroundColor Gray
}

# ──────────────── Résumé ────────────────
Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  ✅ Tous les services sont lancés !" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  📋 URLs Swagger (documentation interactive) :" -ForegroundColor White
Write-Host "     • Hôtel     : http://localhost:8001/docs" -ForegroundColor White
Write-Host "     • Inventaire: http://localhost:8002/docs" -ForegroundColor White
Write-Host "     • Restaurant: http://localhost:8003/docs" -ForegroundColor White
Write-Host ""
Write-Host "  Appuyez sur Ctrl+C pour arrêter tous les services." -ForegroundColor Gray
Write-Host ""

# Attendre que l'utilisateur arrête
try {
    Wait-Process -Id $hotel.Id
} catch {
    # Nettoyage
    Stop-Process -Id $hotel.Id -ErrorAction SilentlyContinue
    Stop-Process -Id $inventaire.Id -ErrorAction SilentlyContinue
    Stop-Process -Id $restaurant.Id -ErrorAction SilentlyContinue
    if ($frontend) { Stop-Process -Id $frontend.Id -ErrorAction SilentlyContinue }
    Write-Host "`n🛑 Services arrêtés." -ForegroundColor Yellow
}
