import { useState, useEffect } from 'react';
import { FiPlus } from 'react-icons/fi';
import { inventaireService } from '../api/services';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';

export default function Stock() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => { loadStock(); }, []);

  const loadStock = async () => {
    try {
      const res = await inventaireService.getStock();
      setArticles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id, qty, motif) => {
    try {
      await inventaireService.updateStock(id, { quantite: qty, motif });
      setAlert({ type: 'success', msg: `Stock mis à jour (${qty > 0 ? '+' : ''}${qty})` });
      loadStock();
    } catch (err) {
      setAlert({ type: 'destructive', msg: `${err.response?.data?.detail || 'Erreur'}` });
    }
    setTimeout(() => setAlert(null), 3000);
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
        <h2 className="text-3xl font-bold tracking-tight">Stock des articles</h2>
        <p className="text-muted-foreground mt-2">Les 4 articles obligatoires par chambre : gel douche, papier hygiénique, pantoufle, brosse à dent</p>
      </div>

      {alert && (
        <div className={`rounded-md border p-4 ${alert.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-600' : 'border-destructive/50 bg-destructive/10 text-destructive'}`}>
          {alert.msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {articles.map(article => (
          <Card key={article.id} className="flex flex-col h-full relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-1 ${article.quantite_stock <= article.seuil_alerte ? 'bg-destructive' : 'bg-green-500'}`} />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{article.nom}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[150px]">{article.description}</p>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-extrabold ${article.quantite_stock <= article.seuil_alerte ? 'text-destructive' : 'text-green-500'}`}>
                    {article.quantite_stock}
                  </div>
                  <div className="text-xs text-muted-foreground">en stock</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 pb-2">
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden mt-4 mb-2">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    article.quantite_stock > 30 ? 'bg-green-500' : article.quantite_stock > 10 ? 'bg-amber-500' : 'bg-destructive'
                  }`}
                  style={{ width: `${Math.min((article.quantite_stock / 50) * 100, 100)}%` }}
                />
              </div>

              {article.quantite_stock <= article.seuil_alerte && (
                <div className="mt-4 rounded border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-destructive flex items-center">
                  <span className="font-semibold mr-1">Alerte:</span> Stock bas ! Seuil: {article.seuil_alerte}
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-2">
              <div className="flex gap-2 w-full">
                <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleUpdate(article.id, 10, 'Réapprovisionnement')}>
                  <FiPlus className="mr-1 h-3 w-3" /> 10
                </Button>
                <Button variant="secondary" size="sm" className="flex-1" onClick={() => handleUpdate(article.id, 25, 'Commande fournisseur')}>
                  <FiPlus className="mr-1 h-3 w-3" /> 25
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
