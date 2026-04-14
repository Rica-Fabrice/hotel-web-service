import { useState, useEffect } from 'react';
import { FiDollarSign } from 'react-icons/fi';
import { hotelService } from '../api/services';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => { loadInvoices(); }, []);

  const loadInvoices = async () => {
    try {
      const res = await hotelService.getInvoices();
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (id) => {
    try {
      await hotelService.payInvoice(id);
      setAlert({ type: 'success', msg: '✅ Facture payée avec succès !' });
      loadInvoices();
    } catch (err) {
      setAlert({ type: 'error', msg: `❌ ${err.response?.data?.detail || 'Erreur paiement'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Factures</h2>
        <p>Émission et encaissement des factures — BPMN : Émettre facture → Encaisser paiement</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Facture</th>
                <th>Réservation</th>
                <th>Montant Chambre</th>
                <th>Montant Restaurant</th>
                <th>Total</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(f => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 600 }}>FAC-{String(f.id).padStart(4, '0')}</td>
                  <td>Rés. #{f.reservation_id}</td>
                  <td>{f.montant_chambre.toFixed(2)}€</td>
                  <td>{f.montant_restaurant > 0 ? `${f.montant_restaurant.toFixed(2)}€` : '—'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{f.total.toFixed(2)}€</td>
                  <td>{new Date(f.date_emission).toLocaleDateString('fr-FR')}</td>
                  <td><span className={`badge ${f.statut_paiement.replace('é', 'e')}`}>{f.statut_paiement}</span></td>
                  <td>
                    {f.statut_paiement === 'en_attente' && (
                      <button className="btn btn-success btn-sm" onClick={() => handlePay(f.id)}>
                        <FiDollarSign /> Encaisser
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr><td colSpan={8}><div className="empty-state"><p>Aucune facture émise</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
