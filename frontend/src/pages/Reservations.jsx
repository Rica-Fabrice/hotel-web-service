import { useState, useEffect } from 'react';
import { FiPlus, FiLogIn, FiLogOut } from 'react-icons/fi';
import { hotelService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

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
      setAlert({ type: 'success', msg: 'Réservation créée avec succès !' });
      setShowModal(false);
      setForm({ client_id: '', chambre_id: '', date_arrivee: '', date_depart: '' });
      loadAll();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleCheckin = async (id) => {
    try {
      await hotelService.checkin(id);
      setAlert({ type: 'success', msg: 'Check-in effectué' });
      loadAll();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleCheckout = async (id) => {
    try {
      await hotelService.checkout(id);
      setAlert({ type: 'success', msg: 'Check-out effectué, nettoyage déclenché' });
      loadAll();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur checkout'}` });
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmée':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Confirmée</Badge>;
      case 'en_cours':
        return <Badge className="bg-amber-500 hover:bg-amber-600">En cours</Badge>;
      case 'terminée':
        return <Badge className="bg-green-500 hover:bg-green-600">Terminée</Badge>;
      case 'annulée':
        return <Badge variant="destructive">Annulée</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full fade-in-0 animate-in duration-300">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Réservations</h2>
          <p className="text-muted-foreground mt-2">Workflow BPMN : Demande → Vérification → Enregistrement → Facture</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <FiPlus className="mr-2 h-4 w-4" /> Nouvelle réservation
        </Button>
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
                <TableHead>ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Chambre</TableHead>
                <TableHead>Arrivée</TableHead>
                <TableHead>Départ</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservations.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">#{r.id}</TableCell>
                  <TableCell>Client #{r.client_id}</TableCell>
                  <TableCell>Chambre #{r.chambre_id}</TableCell>
                  <TableCell>{new Date(r.date_arrivee).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell>{new Date(r.date_depart).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell>{getStatusBadge(r.statut)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {r.statut === 'confirmée' && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleCheckin(r.id)} title="Check-in">
                          <FiLogIn className="mr-2 h-4 w-4" /> Check-in
                        </Button>
                      )}
                      {(r.statut === 'en_cours' || r.statut === 'confirmée') && (
                        <Button variant="secondary" size="sm" onClick={() => handleCheckout(r.id)} title="Check-out">
                          <FiLogOut className="mr-2 h-4 w-4" /> Check-out
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {reservations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    Aucune réservation
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Nouvelle Réservation</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="client_id">Client</Label>
              <select 
                id="client_id"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required 
                value={form.client_id} 
                onChange={e => setForm({ ...form, client_id: e.target.value })}
              >
                <option value="">Sélectionner un client</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.prenom} {c.nom} - {c.piece_identite}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="chambre_id">Chambre disponible</Label>
              <select 
                id="chambre_id"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required 
                value={form.chambre_id} 
                onChange={e => setForm({ ...form, chambre_id: e.target.value })}
              >
                <option value="">Sélectionner une chambre</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>#{r.numero} - {r.categorie} ({r.tarif}€/nuit)</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date_arrivee">Date d'arrivée</Label>
                <Input id="date_arrivee" type="datetime-local" required value={form.date_arrivee} onChange={e => setForm({ ...form, date_arrivee: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_depart">Date de départ</Label>
                <Input id="date_depart" type="datetime-local" required value={form.date_depart} onChange={e => setForm({ ...form, date_depart: e.target.value })} />
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
              <Button type="submit">Réserver</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
