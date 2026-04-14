import { useState, useEffect } from 'react';
import { FiPlus, FiX, FiSend, FiDollarSign } from 'react-icons/fi';
import { restaurantService } from '../api/services';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showTransfer, setShowTransfer] = useState(null);
  const [alert, setAlert] = useState(null);
  const [form, setForm] = useState({
    reservation_id: '', table_numero: '', items: [{ menu_item_id: '', quantite: 1 }], note: ''
  });
  const [factureId, setFactureId] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [ordRes, menuRes] = await Promise.all([
        restaurantService.getOrders(),
        restaurantService.getMenu(),
      ]);
      setOrders(ordRes.data);
      setMenuItems(menuRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { menu_item_id: '', quantite: 1 }] });
  };

  const removeItem = (index) => {
    const items = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: items.length ? items : [{ menu_item_id: '', quantite: 1 }] });
  };

  const updateItem = (index, field, value) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    setForm({ ...form, items });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        reservation_id: form.reservation_id ? parseInt(form.reservation_id) : null,
        items: form.items.map(i => ({ menu_item_id: parseInt(i.menu_item_id), quantite: parseInt(i.quantite) })),
      };
      await restaurantService.createOrder(payload);
      setAlert({ type: 'success', msg: '✅ Commande créée !' });
      setShowModal(false);
      setForm({ reservation_id: '', table_numero: '', items: [{ menu_item_id: '', quantite: 1 }], note: '' });
      loadData();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleTransfer = async (orderId) => {
    try {
      await restaurantService.transferToRoom(orderId, parseInt(factureId));
      setAlert({ type: 'success', msg: '✅ Note transférée à la facture de la chambre !' });
      setShowTransfer(null);
      setFactureId('');
      loadData();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur transfert'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleDirectPay = async (orderId) => {
    try {
      await restaurantService.payOrderDirect(orderId);
      setAlert({ type: 'success', msg: '✅ Paiement direct effectué !' });
      loadData();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Commandes Restaurant</h2>
          <p>BPMN : Prendre commande → Type de paiement (Direct / Transférer à la chambre)</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus /> Nouvelle commande
        </button>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Commande</th>
                <th>Table</th>
                <th>Réservation</th>
                <th>Total</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 600 }}>CMD-{String(o.id).padStart(4, '0')}</td>
                  <td>{o.table_numero || '—'}</td>
                  <td>{o.reservation_id ? `Rés. #${o.reservation_id}` : '—'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{o.total.toFixed(2)}€</td>
                  <td><span className={`badge ${o.statut}`}>{o.statut}</span></td>
                  <td>
                    {(o.statut === 'en_attente' || o.statut === 'servie') && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleDirectPay(o.id)}>
                          <FiDollarSign /> Payer
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowTransfer(o.id)}>
                          <FiSend /> Transférer
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={6}><div className="empty-state"><p>Aucune commande</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nouvelle Commande */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Nouvelle Commande</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-row">
                <div className="form-group">
                  <label>N° Table</label>
                  <input className="form-control" placeholder="Ex: T1" value={form.table_numero} onChange={e => setForm({ ...form, table_numero: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Réservation (optionnel)</label>
                  <input className="form-control" type="number" placeholder="ID réservation" value={form.reservation_id} onChange={e => setForm({ ...form, reservation_id: e.target.value })} />
                </div>
              </div>

              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Articles commandés</label>
              {form.items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                  <select className="form-control" style={{ flex: 3 }} required value={item.menu_item_id} onChange={e => updateItem(idx, 'menu_item_id', e.target.value)}>
                    <option value="">Choisir un plat</option>
                    {menuItems.map(m => (
                      <option key={m.id} value={m.id}>{m.nom} — {m.prix}€</option>
                    ))}
                  </select>
                  <input className="form-control" style={{ flex: 1 }} type="number" min="1" value={item.quantite} onChange={e => updateItem(idx, 'quantite', e.target.value)} />
                  {form.items.length > 1 && (
                    <button type="button" className="btn-icon" onClick={() => removeItem(idx)}><FiX /></button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItem} style={{ marginBottom: '16px' }}>
                <FiPlus /> Ajouter un article
              </button>

              <div className="form-group">
                <label>Note</label>
                <input className="form-control" placeholder="Instructions spéciales..." value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Commander</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Transfert Note */}
      {showTransfer && (
        <div className="modal-overlay" onClick={() => setShowTransfer(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Transférer la note</h3>
              <button className="modal-close" onClick={() => setShowTransfer(null)}><FiX /></button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '0.88rem' }}>
              Transférer la note de la commande vers la facture de la chambre du client.
            </p>
            <div className="form-group">
              <label>ID de la facture chambre</label>
              <input className="form-control" type="number" required placeholder="Ex: 1" value={factureId} onChange={e => setFactureId(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowTransfer(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={() => handleTransfer(showTransfer)}>
                <FiSend /> Transférer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
