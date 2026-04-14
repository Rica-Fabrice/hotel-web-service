import { useState, useEffect } from 'react';
import { FiPlus, FiX, FiSend, FiDollarSign } from 'react-icons/fi';
import { restaurantService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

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
      setAlert({ type: 'success', msg: 'Commande créée !' });
      setShowModal(false);
      setForm({ reservation_id: '', table_numero: '', items: [{ menu_item_id: '', quantite: 1 }], note: '' });
      loadData();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleTransfer = async (orderId) => {
    try {
      await restaurantService.transferToRoom(orderId, parseInt(factureId));
      setAlert({ type: 'success', msg: 'Note transférée à la facture de la chambre !' });
      setShowTransfer(null);
      setFactureId('');
      loadData();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur transfert'}` });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const handleDirectPay = async (orderId) => {
    try {
      await restaurantService.payOrderDirect(orderId);
      setAlert({ type: 'success', msg: 'Paiement direct effectué !' });
      loadData();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur'}` });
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
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Commandes Restaurant</h2>
          <p className="text-muted-foreground mt-2">BPMN : Prendre commande → Type de paiement (Direct / Transférer à la chambre)</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <FiPlus className="mr-2 h-4 w-4" /> Nouvelle commande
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
                <TableHead>Commande</TableHead>
                <TableHead>Table</TableHead>
                <TableHead>Réservation</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map(o => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">CMD-{String(o.id).padStart(4, '0')}</TableCell>
                  <TableCell>{o.table_numero || '-'}</TableCell>
                  <TableCell>{o.reservation_id ? `Rés. #${o.reservation_id}` : '-'}</TableCell>
                  <TableCell className="font-bold text-amber-500">{o.total.toFixed(2)}€</TableCell>
                  <TableCell>
                    <Badge variant={o.statut === 'payée' || o.statut === 'transferee' ? 'default' : 'secondary'} className={o.statut === 'payée' ? 'bg-green-500 hover:bg-green-600' : ''}>
                      {o.statut}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {(o.statut === 'en_attente' || o.statut === 'servie') && (
                      <div className="flex justify-end gap-2">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleDirectPay(o.id)}>
                          <FiDollarSign className="mr-2 h-4 w-4" /> Payer
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setShowTransfer(o.id)}>
                          <FiSend className="mr-2 h-4 w-4" /> Transférer
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Aucune commande
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nouvelle Commande</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="table_numero">N° Table</Label>
                <Input id="table_numero" placeholder="Ex: T1" value={form.table_numero} onChange={e => setForm({ ...form, table_numero: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reservation_id">Réservation (optionnel)</Label>
                <Input id="reservation_id" type="number" placeholder="ID réservation" value={form.reservation_id} onChange={e => setForm({ ...form, reservation_id: e.target.value })} />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex justify-between items-center">
                Articles commandés
              </Label>
              
              {form.items.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <div className="flex-3 w-full">
                     <select 
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        required 
                        value={item.menu_item_id} 
                        onChange={e => updateItem(idx, 'menu_item_id', e.target.value)}
                      >
                      <option value="">Choisir un plat</option>
                      {menuItems.map(m => (
                        <option key={m.id} value={m.id}>{m.nom} - {m.prix}€</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1 w-24">
                    <Input type="number" min="1" value={item.quantite} onChange={e => updateItem(idx, 'quantite', e.target.value)} />
                  </div>
                  {form.items.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" className="text-destructive px-2" onClick={() => removeItem(idx)}>
                      <FiX />
                    </Button>
                  )}
                </div>
              ))}
              
              <Button type="button" variant="secondary" size="sm" onClick={addItem} className="mt-2 text-xs">
                <FiPlus className="mr-2 h-3 w-3" /> Ajouter un article
              </Button>
            </div>

            <div className="space-y-2 pt-2 border-t">
              <Label htmlFor="note">Note</Label>
              <Input id="note" placeholder="Instructions spéciales..." value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
              <Button type="submit">Commander</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showTransfer} onOpenChange={(open) => !open && setShowTransfer(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Transférer la note</DialogTitle>
            <DialogDescription>
              Transférer la note de la commande vers la facture de la chambre du client.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="factureId">ID de la facture chambre</Label>
              <Input id="factureId" type="number" required placeholder="Ex: 1" value={factureId} onChange={e => setFactureId(e.target.value)} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowTransfer(null)}>Annuler</Button>
              <Button onClick={() => handleTransfer(showTransfer)}>
                <FiSend className="mr-2 h-4 w-4" /> Transférer
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
