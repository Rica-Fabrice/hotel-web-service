import { useState, useEffect } from 'react';
import { FiCheck } from 'react-icons/fi';
import { inventaireService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';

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
      setAlert({ type: 'success', msg: 'Ménage terminé ! Chambre notifiée comme propre.' });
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
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Ménage</h2>
        <p className="text-muted-foreground mt-2">BPMN : Signal nettoyage → Nettoyage kit 4 articles → Notifier propreté à la réception</p>
      </div>

      {alert && (
        <div className={`rounded-md border p-4 ${alert.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-600' : 'border-destructive/50 bg-destructive/10 text-destructive'}`}>
          {alert.msg}
        </div>
      )}

      {pending.length > 0 && (
        <Card className="border-amber-500/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-amber-600 flex items-center gap-2">Ménages en cours ({pending.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {pending.map(m => (
              <div key={m.id} className="flex justify-between items-center p-4 bg-muted rounded-lg border border-border/50">
                <div>
                  <span className="font-semibold text-foreground">Chambre #{m.chambre_id}</span>
                  <span className="text-muted-foreground text-sm ml-3">{m.effectue_par}</span>
                </div>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleComplete(m.id)}>
                  <FiCheck className="mr-2 h-4 w-4" /> Terminer le ménage
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Historique des ménages</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Chambre</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Effectué par</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Notifié</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menages.map(m => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">#{m.id}</TableCell>
                  <TableCell>Chambre #{m.chambre_id}</TableCell>
                  <TableCell>{new Date(m.date_menage).toLocaleString('fr-FR')}</TableCell>
                  <TableCell>{m.effectue_par}</TableCell>
                  <TableCell>
                    <Badge variant={m.statut === 'terminé' ? 'default' : 'secondary'} className={m.statut === 'terminé' ? 'bg-green-500 hover:bg-green-600' : 'bg-amber-500/20 text-amber-600 hover:bg-amber-500/30'}>
                      {m.statut}
                    </Badge>
                  </TableCell>
                  <TableCell>{m.notifie_reception ? 'Notifié' : 'En attente'}</TableCell>
                </TableRow>
              ))}
              {menages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Aucun ménage enregistré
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
