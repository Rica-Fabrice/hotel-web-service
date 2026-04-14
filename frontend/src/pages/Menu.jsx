import { useState, useEffect } from 'react';
import { restaurantService } from '../api/services';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadMenu(); }, []);

  const loadMenu = async () => {
    try {
      const [menuRes, catRes] = await Promise.all([
        restaurantService.getMenu(),
        restaurantService.getCategories(),
      ]);
      setItems(menuRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = activeCategory === "all"
    ? items
    : items.filter(i => i.categorie_id === parseInt(activeCategory));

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
          <h2 className="text-3xl font-bold tracking-tight">Menu du Restaurant</h2>
          <p className="text-muted-foreground mt-2">Carte diffusée sur le site web et la page Facebook</p>
        </div>
      </div>

      <Tabs defaultValue="all" value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <TabsList>
          <TabsTrigger value="all">
            Tous
          </TabsTrigger>
          {categories.map(cat => (
            <TabsTrigger key={cat.id} value={cat.id.toString()}>
              {cat.nom}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map(item => (
          <Card key={item.id} className="flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{item.nom}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </CardContent>
            <CardFooter className="pt-4 border-t flex justify-between items-center mt-auto">
              <span className="text-lg font-bold">{item.prix.toFixed(2)}€</span>
              <Badge variant={item.disponible ? "default" : "destructive"} className={item.disponible ? "bg-green-500 hover:bg-green-600" : ""}>
                {item.disponible ? 'Disponible' : 'Indisponible'}
              </Badge>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
