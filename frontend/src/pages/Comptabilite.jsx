import { useState, useEffect } from 'react';
import { FiDollarSign, FiPackage, FiCalendar, FiAlertTriangle } from 'react-icons/fi';
import { hotelService, inventaireService, restaurantService } from '../api/services';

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

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Comptabilité</h2>
        <p>BPMN : Clôturer la journée et vérifier stocks — Tableau de bord comptable</p>
      </div>

      {/* KPIs */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon gold"><FiDollarSign /></div>
          <div className="stat-info">
            <h3>{dailyReport?.ca_total?.toFixed(2) || '0.00'}€</h3>
            <p>CA total du jour</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><FiCalendar /></div>
          <div className="stat-info">
            <h3>{dailyReport?.nombre_factures || 0}</h3>
            <p>Factures émises</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><FiPackage /></div>
          <div className="stat-info">
            <h3>{stockDashboard?.total_menages_jour || 0}</h3>
            <p>Ménages du jour</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><FiDollarSign /></div>
          <div className="stat-info">
            <h3>{dailyOrders?.ca_total?.toFixed(2) || '0.00'}€</h3>
            <p>CA Restaurant</p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Détail Facturation */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📊 Détail Facturation</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>CA Chambres</span>
              <span style={{ fontWeight: 700 }}>{dailyReport?.ca_chambre?.toFixed(2) || '0.00'}€</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>CA Restaurant</span>
              <span style={{ fontWeight: 700 }}>{dailyReport?.ca_restaurant?.toFixed(2) || '0.00'}€</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
              <span style={{ fontWeight: 600 }}>Total</span>
              <span style={{ fontWeight: 800, color: 'var(--gold)', fontSize: '1.2rem' }}>{dailyReport?.ca_total?.toFixed(2) || '0.00'}€</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Factures payées</span>
              <span className="badge propre">{dailyReport?.factures_payees || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Factures en attente</span>
              <span className="badge en_attente">{dailyReport?.factures_en_attente || 0}</span>
            </div>
          </div>
        </div>

        {/* Alertes Stock */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📦 État des Stocks</span>
          </div>
          {stockDashboard?.alertes && stockDashboard.alertes.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {stockDashboard.alertes.map((alerte, i) => (
                <div key={i} className="alert alert-warning" style={{ margin: 0 }}>
                  <FiAlertTriangle /> {alerte}
                </div>
              ))}
            </div>
          ) : (
            <div className="alert alert-success" style={{ marginBottom: '16px' }}>
              ✅ Tous les stocks sont à un niveau acceptable
            </div>
          )}

          {stockDashboard?.articles?.map(article => (
            <div key={article.id} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{article.nom}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{article.quantite_stock} unités</span>
              </div>
              <div className="stock-bar-container">
                <div
                  className={`stock-bar ${article.quantite_stock > 30 ? 'high' : article.quantite_stock > 10 ? 'medium' : 'low'}`}
                  style={{ width: `${Math.min((article.quantite_stock / 50) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
