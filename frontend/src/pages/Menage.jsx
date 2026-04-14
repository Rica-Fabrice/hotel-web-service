import { useState, useEffect } from 'react';
import { FiCheck } from 'react-icons/fi';
import { inventaireService } from '../api/services';

export default function Menage() {
  const [menages, setMenages] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [menRes, pendRes] = await Promise.all([
        inventaireService.getMenages(),
        inventaireService.getPendingMenages(),
      ]);
      setMenages(menRes.data);
      setPending(pendRes.data.menages || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      await inventaireService.completeMenage(id);
      setAlert({ type: 'success', msg: '✅ Ménage terminé ! Chambre notifiée comme propre.' });
      loadData();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Ménage</h2>
        <p>BPMN : Signal nettoyage → Nettoyage kit 4 articles → Notifier propreté à la réception</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      {pending.length > 0 && (
        <div className="card" style={{ marginBottom: '24px', borderColor: 'rgba(255, 201, 60, 0.3)' }}>
          <div className="card-header">
            <span className="card-title">🧹 Ménages en cours ({pending.length})</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pending.map(m => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-dark)', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontWeight: 600 }}>Chambre #{m.chambre_id}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginLeft: '12px' }}>{m.effectue_par}</span>
                </div>
                <button className="btn btn-success btn-sm" onClick={() => handleComplete(m.id)}>
                  <FiCheck /> Terminer le ménage
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">📋 Historique des ménages</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Chambre</th>
                <th>Date</th>
                <th>Effectué par</th>
                <th>Statut</th>
                <th>Notifié</th>
              </tr>
            </thead>
            <tbody>
              {menages.map(m => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600 }}>#{m.id}</td>
                  <td>Chambre #{m.chambre_id}</td>
                  <td>{new Date(m.date_menage).toLocaleString('fr-FR')}</td>
                  <td>{m.effectue_par}</td>
                  <td><span className={`badge ${m.statut === 'terminé' ? 'terminee' : 'en_cours'}`}>{m.statut}</span></td>
                  <td>{m.notifie_reception ? '✅' : '⏳'}</td>
                </tr>
              ))}
              {menages.length === 0 && (
                <tr><td colSpan={6}><div className="empty-state"><p>Aucun ménage enregistré</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
