import { useState, useEffect } from 'react';
import { FiDollarSign } from 'react-icons/fi';
import { hotelService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';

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
      setAlert({ type: 'success', msg: 'Facture payée avec succès !' });
      loadInvoices();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur paiement'}` });
    }
    setTimeout(() => setAlert(null), 4000);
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
        <h2 className="text-3xl font-bold tracking-tight">Factures</h2>
        <p className="text-muted-foreground mt-2">Émission et encaissement des factures - BPMN : Émettre facture → Encaisser paiement</p>
      </div>

      {alert && (
        <div className={`rounded-md border p-4 ${alert.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-600' : 'border-destructive/50 bg-destructive/10 text-destructive'}`}>
          {alert.msg}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Facture</TableHead>
                <TableHead>Réservation</TableHead>
                <TableHead>Montant Chambre</TableHead>
                <TableHead>Montant Restaurant</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map(f => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">FAC-{String(f.id).padStart(4, '0')}</TableCell>
                  <TableCell>Rés. #{f.reservation_id}</TableCell>
                  <TableCell>{f.montant_chambre.toFixed(2)}€</TableCell>
                  <TableCell>{f.montant_restaurant > 0 ? `${f.montant_restaurant.toFixed(2)}€` : '-'}</TableCell>
                  <TableCell className="font-bold text-amber-500">{f.total.toFixed(2)}€</TableCell>
                  <TableCell>{new Date(f.date_emission).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell>
                    <Badge variant={f.statut_paiement === 'payée' ? 'default' : 'secondary'} className={f.statut_paiement === 'payée' ? 'bg-green-500 hover:bg-green-600' : ''}>
                      {f.statut_paiement}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {f.statut_paiement === 'en_attente' && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handlePay(f.id)}>
                        <FiDollarSign className="mr-2 h-4 w-4" /> Encaisser
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {invoices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                    Aucune facture émise
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
