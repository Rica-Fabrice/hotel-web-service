import { useState, useEffect } from 'react';
import { hotelService } from '../api/services';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadRooms(); }, []);

  const loadRooms = async () => {
    try {
      const res = await hotelService.getRooms();
      setRooms(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? rooms : rooms.filter(r => r.statut === filter);
  const categories = ['all', 'propre', 'occupée', 'sale'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="w-12 h-12 border-4 border-muted rounded-full border-t-primary animate-spin"></div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'propre':
        return <Badge className="bg-green-500 hover:bg-green-600">Propre</Badge>;
      case 'occupée':
        return <Badge className="bg-amber-500 hover:bg-amber-600">Occupée</Badge>;
      case 'sale':
        return <Badge variant="destructive">Sale</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full fade-in-0 animate-in duration-300">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Chambres</h2>
          <p className="text-muted-foreground mt-2">Gestion des 10 chambres de l'hôtel - 3 catégories</p>
        </div>
      </div>

      <Tabs defaultValue="all" onValueChange={setFilter} className="w-full">
        <TabsList className="mb-6">
          {categories.map(cat => (
            <TabsTrigger key={cat} value={cat} className="capitalize">
              {cat === 'all' ? 'Toutes' : cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(room => (
          <Card key={room.id} className="overflow-hidden">
            <div className={`h-1 w-full ${
              room.categorie === 'Standard' ? 'bg-blue-500' :
              room.categorie === 'Suite Senior' ? 'bg-amber-500' : 'bg-primary'
            }`} />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl font-bold">#{room.numero}</CardTitle>
                  <p className="text-sm font-medium text-muted-foreground mt-1">{room.categorie}</p>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold">{room.tarif}€</span>
                  <span className="text-xs text-muted-foreground block">/nuit</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{room.description}</p>
            </CardContent>
            <CardFooter className="pt-2 border-t mt-auto">
              <div className="w-full flex justify-between items-center">
                <span className="text-xs font-medium text-muted-foreground">Statut actuel</span>
                {getStatusBadge(room.statut)}
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
