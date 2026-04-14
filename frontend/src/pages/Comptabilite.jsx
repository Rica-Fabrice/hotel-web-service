import { useState, useEffect } from 'react';
import { FiDollarSign, FiPackage, FiCalendar, FiAlertTriangle } from 'react-icons/fi';
import { hotelService, inventaireService, restaurantService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export default function Comptabilite() {
  const [dailyReport, setDailyReport] = useState(null);
  const [stockDashboard, setStockDashboard] = useState(null);
  const [dailyOrders, setDailyOrders] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [reportRes, stockRes, ordersRes] = await Promise.all([
        hotelService.getDailyReport(),
        inventaireService.getStockDashboard(),
        restaurantService.getDailyOrders(),
      ]);
      setDailyReport(reportRes.data);
      setStockDashboard(stockRes.data);
      setDailyOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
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

  return (
    <div className="flex flex-col gap-6 w-full fade-in-0 animate-in duration-300">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Comptabilité</h2>
        <p className="text-muted-foreground mt-2">BPMN : Clôturer la journée et vérifier stocks - Tableau de bord comptable</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CA total du jour</CardTitle>
            <FiDollarSign className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyReport?.ca_total?.toFixed(2) || '0.00'}€</div>
            <p className="text-xs text-muted-foreground mt-1">Chambres + Restaurant</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Factures émises</CardTitle>
            <FiCalendar className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyReport?.nombre_factures || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Aujourd'hui</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ménages du jour</CardTitle>
            <FiPackage className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stockDashboard?.total_menages_jour || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Nettoyages terminés</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CA Restaurant</CardTitle>
            <FiDollarSign className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyOrders?.ca_total?.toFixed(2) || '0.00'}€</div>
            <p className="text-xs text-muted-foreground mt-1">Commandes servies/payées</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Détail Facturation</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">CA Chambres</span>
              <span className="font-semibold text-lg">{dailyReport?.ca_chambre?.toFixed(2) || '0.00'}€</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">CA Restaurant</span>
              <span className="font-semibold text-lg">{dailyReport?.ca_restaurant?.toFixed(2) || '0.00'}€</span>
            </div>
            <div className="flex justify-between items-center border-t pt-4">
              <span className="font-bold">Total</span>
              <span className="font-extrabold text-amber-500 text-xl">{dailyReport?.ca_total?.toFixed(2) || '0.00'}€</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-muted-foreground">Factures payées</span>
              <Badge className="bg-green-500 hover:bg-green-600">{dailyReport?.factures_payees || 0}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Factures en attente</span>
              <Badge variant="secondary">{dailyReport?.factures_en_attente || 0}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>État des Stocks</CardTitle>
          </CardHeader>
          <CardContent>
            {stockDashboard?.alertes && stockDashboard.alertes.length > 0 ? (
              <div className="flex flex-col gap-2 mb-4">
                {stockDashboard.alertes.map((alerte, i) => (
                  <div key={i} className="flex flex-row items-center rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    <FiAlertTriangle className="mr-2 h-4 w-4" /> {alerte}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mb-4 rounded-md border border-green-500/50 bg-green-500/10 px-3 py-2 text-sm text-green-600">
                Tous les stocks sont à un niveau acceptable
              </div>
            )}

            <div className="space-y-4">
              {stockDashboard?.articles?.map(article => (
                <div key={article.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{article.nom}</span>
                    <span className="font-semibold">{article.quantite_stock} unités</span>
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
