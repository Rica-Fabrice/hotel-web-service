import { useState, useEffect } from 'react';
import { FiPlus, FiMinus } from 'react-icons/fi';
import { inventaireService } from '../api/services';

export default function Stock() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => { loadStock(); }, []);

  const loadStock = async () => {
    try {
      const res = await inventaireService.getStock();
      setArticles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id, qty, motif) => {
    try {
      await inventaireService.updateStock(id, { quantite: qty, motif });
      setAlert({ type: 'success', msg: `✅ Stock mis à jour (${qty > 0 ? '+' : ''}${qty})` });
      loadStock();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 3000);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Stock des articles</h2>
        <p>Les 4 articles obligatoires par chambre : gel douche, papier hygiénique, pantoufle, brosse à dent</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <div className="stats-grid">
        {articles.map(article => (
          <div key={article.id} className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{article.nom}</h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{article.description}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: article.quantite_stock <= article.seuil_alerte ? 'var(--accent)' : 'var(--success)' }}>
                  {article.quantite_stock}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>en stock</div>
              </div>
            </div>

            <div className="stock-bar-container" style={{ marginBottom: '16px' }}>
              <div
                className={`stock-bar ${article.quantite_stock > 30 ? 'high' : article.quantite_stock > 10 ? 'medium' : 'low'}`}
                style={{ width: `${Math.min((article.quantite_stock / 50) * 100, 100)}%` }}
              ></div>
            </div>

            {article.quantite_stock <= article.seuil_alerte && (
              <div className="alert alert-warning" style={{ marginBottom: '12px', padding: '8px 12px' }}>
                ⚠️ Stock bas ! Seuil d'alerte : {article.seuil_alerte}
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-success btn-sm" style={{ flex: 1 }} onClick={() => handleUpdate(article.id, 10, 'Réapprovisionnement')}>
                <FiPlus /> +10
              </button>
              <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleUpdate(article.id, 25, 'Commande fournisseur')}>
                <FiPlus /> +25
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
