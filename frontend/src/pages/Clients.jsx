import { useState, useEffect } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { hotelService } from '../api/services';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState(null);
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', telephone: '', piece_identite: ''
  });

  useEffect(() => { loadClients(); }, []);

  const loadClients = async () => {
    try {
      const res = await hotelService.getClients();
      setClients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await hotelService.createClient(form);
      setAlert({ type: 'success', msg: '✅ Client enregistré avec succès' });
      setShowModal(false);
      setForm({ nom: '', prenom: '', email: '', telephone: '', piece_identite: '' });
      loadClients();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur lors de la création'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Clients</h2>
          <p>Gestion des clients enregistrés</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus /> Nouveau client
        </button>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Pièce d'identité</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>#{c.id}</td>
                  <td>{c.nom}</td>
                  <td>{c.prenom}</td>
                  <td>{c.email}</td>
                  <td>{c.telephone || '—'}</td>
                  <td><span className="badge confirmee">{c.piece_identite}</span></td>
                </tr>
              ))}
              {clients.length === 0 && (
                <tr><td colSpan={6}><div className="empty-state"><p>Aucun client enregistré</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nouveau Client */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nouveau Client</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom</label>
                  <input className="form-control" required value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Prénom</label>
                  <input className="form-control" required value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Email</label>
                <input className="form-control" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input className="form-control" value={form.telephone} onChange={e => setForm({ ...form, telephone: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Pièce d'identité *</label>
                <input className="form-control" required placeholder="Ex: CNI-123456 ou PASSEPORT-789012" value={form.piece_identite} onChange={e => setForm({ ...form, piece_identite: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
