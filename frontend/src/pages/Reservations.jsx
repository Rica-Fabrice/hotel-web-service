import { useState, useEffect } from 'react';
import { FiPlus, FiX, FiLogIn, FiLogOut } from 'react-icons/fi';
import { hotelService } from '../api/services';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState(null);
  const [form, setForm] = useState({
    client_id: '', chambre_id: '', date_arrivee: '', date_depart: ''
  });

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const [resRes, roomRes, clientRes] = await Promise.all([
        hotelService.getReservations(),
        hotelService.getAvailableRooms(),
        hotelService.getClients(),
      ]);
      setReservations(resRes.data);
      setRooms(roomRes.data);
      setClients(clientRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await hotelService.createReservation({
        ...form,
        client_id: parseInt(form.client_id),
        chambre_id: parseInt(form.chambre_id),
      });
      setAlert({ type: 'success', msg: '✅ Réservation créée avec succès !' });
      setShowModal(false);
      setForm({ client_id: '', chambre_id: '', date_arrivee: '', date_depart: '' });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleCheckin = async (id) => {
    try {
      await hotelService.checkin(id);
      setAlert({ type: 'success', msg: '✅ Check-in effectué' });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleCheckout = async (id) => {
    try {
      await hotelService.checkout(id);
      setAlert({ type: 'success', msg: '✅ Check-out effectué, nettoyage déclenché' });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur checkout'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Réservations</h2>
          <p>Workflow BPMN : Demande → Vérification → Enregistrement → Facture → Encaissement</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus /> Nouvelle réservation
        </button>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                <th>Chambre</th>
                <th>Arrivée</th>
                <th>Départ</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>#{r.id}</td>
                  <td>Client #{r.client_id}</td>
                  <td>Chambre #{r.chambre_id}</td>
                  <td>{new Date(r.date_arrivee).toLocaleDateString('fr-FR')}</td>
                  <td>{new Date(r.date_depart).toLocaleDateString('fr-FR')}</td>
                  <td><span className={`badge ${r.statut.replace('é', 'e')}`}>{r.statut}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {r.statut === 'confirmée' && (
                        <button className="btn btn-success btn-sm" onClick={() => handleCheckin(r.id)} title="Check-in">
                          <FiLogIn /> Check-in
                        </button>
                      )}
                      {(r.statut === 'en_cours' || r.statut === 'confirmée') && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleCheckout(r.id)} title="Check-out">
                          <FiLogOut /> Check-out
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {reservations.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state"><p>Aucune réservation</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nouvelle Réservation */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nouvelle Réservation</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Client</label>
                <select className="form-control" required value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Sélectionner un client</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.prenom} {c.nom} — {c.piece_identite}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Chambre disponible</label>
                <select className="form-control" required value={form.chambre_id} onChange={e => setForm({ ...form, chambre_id: e.target.value })}>
                  <option value="">Sélectionner une chambre</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>#{r.numero} — {r.categorie} ({r.tarif}€/nuit)</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date d'arrivée</label>
                  <input className="form-control" type="datetime-local" required value={form.date_arrivee} onChange={e => setForm({ ...form, date_arrivee: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Date de départ</label>
                  <input className="form-control" type="datetime-local" required value={form.date_depart} onChange={e => setForm({ ...form, date_depart: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Réserver</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
