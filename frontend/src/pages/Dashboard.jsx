import { useState, useEffect } from 'react';
import { FiKey, FiUsers, FiCalendar, FiDollarSign } from 'react-icons/fi';
import { hotelService, inventaireService } from '../api/services';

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

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!data) return <div className="alert alert-error">❌ Impossible de charger le tableau de bord. Vérifiez que les services sont lancés.</div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Tableau de bord</h2>
        <p>Vue d'ensemble du système hôtelier</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><FiKey /></div>
          <div className="stat-info">
            <h3>{data.total_chambres}</h3>
            <p>Chambres totales</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green"><FiKey /></div>
          <div className="stat-info">
            <h3>{data.chambres_propres}</h3>
            <p>Chambres disponibles</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon gold"><FiUsers /></div>
          <div className="stat-info">
            <h3>{data.chambres_occupees}</h3>
            <p>Chambres occupées</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red"><FiDollarSign /></div>
          <div className="stat-info">
            <h3>{data.ca_jour.toFixed(2)}€</h3>
            <p>CA du jour</p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">📊 Activité du jour</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Réservations</span>
              <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{data.reservations_jour}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Factures émises</span>
              <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{data.factures_jour}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Chambres sales</span>
              <span style={{ fontWeight: 700, fontSize: '1.1rem', color: data.chambres_sales > 0 ? 'var(--accent)' : 'var(--success)' }}>{data.chambres_sales}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">📦 Stock des articles</span>
          </div>
          {stockData && stockData.map((article) => (
            <div key={article.id} style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{article.nom}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{article.quantite_stock}</span>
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
