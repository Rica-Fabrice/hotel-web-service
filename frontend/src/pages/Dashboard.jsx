import { useState, useEffect } from 'react';
import { FiKey, FiUsers, FiCalendar, FiDollarSign } from 'react-icons/fi';
import { hotelService, inventaireService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashRes, stockRes] = await Promise.all([
        hotelService.getDashboard(),
        inventaireService.getStock(),
      ]);
      setData(dashRes.data);
      setStockData(stockRes.data);
    } catch (err) {
      console.error('Erreur chargement dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="w-12 h-12 border-4 border-muted rounded-full border-t-primary animate-spin"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-destructive">
        Impossible de charger le tableau de bord. Vérifiez que les services sont lancés.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full fade-in-0 animate-in duration-300">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tableau de bord</h2>
        <p className="text-muted-foreground mt-2">Vue d'ensemble du système hôtelier</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chambres totales</CardTitle>
            <FiKey className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.total_chambres}</div>
            <p className="text-xs text-muted-foreground">Dans l'établissement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chambres disponibles</CardTitle>
            <FiKey className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.chambres_propres}</div>
            <p className="text-xs text-muted-foreground">Prêtes à être louées</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chambres occupées</CardTitle>
            <FiUsers className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.chambres_occupees}</div>
            <p className="text-xs text-muted-foreground">Clients actuels</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CA du jour</CardTitle>
            <FiDollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.ca_jour.toFixed(2)}€</div>
            <p className="text-xs text-muted-foreground">Chiffre d'affaires estimé</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Activité du jour</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Réservations</span>
              <span className="font-bold text-lg">{data.reservations_jour}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Factures émises</span>
              <span className="font-bold text-lg">{data.factures_jour}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Chambres sales</span>
              <span className={`font-bold text-lg ${data.chambres_sales > 0 ? 'text-destructive' : 'text-green-500'}`}>
                {data.chambres_sales}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock des articles (Aperçu)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stockData && stockData.slice(0, 5).map((article) => (
                <div key={article.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{article.nom}</span>
                    <span className="text-sm font-semibold">{article.quantite_stock}</span>
                  </div>
                  <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        article.quantite_stock > 30 ? 'bg-green-500' : article.quantite_stock > 10 ? 'bg-amber-500' : 'bg-destructive'
                      }`}
                      style={{ width: `${Math.min((article.quantite_stock / 50) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
