import { useState, useEffect } from 'react';
import { restaurantService } from '../api/services';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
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

  const filteredItems = activeCategory
    ? items.filter(i => i.categorie_id === activeCategory)
    : items;

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Menu du Restaurant</h2>
        <p>Carte diffusée sur le site web et la page Facebook</p>
      </div>

      <div className="tabs">
        <button
          className={`tab ${!activeCategory ? 'active' : ''}`}
          onClick={() => setActiveCategory(null)}
        >
          Tous ({items.length})
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`tab ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.nom} ({items.filter(i => i.categorie_id === cat.id).length})
          </button>
        ))}
      </div>

      <div className="menu-grid">
        {filteredItems.map(item => (
          <div key={item.id} className="menu-card">
            <div className="menu-card-name">{item.nom}</div>
            <div className="menu-card-desc">{item.description}</div>
            <div className="menu-card-footer">
              <span className="menu-card-price">{item.prix.toFixed(2)}€</span>
              <span className={`badge ${item.disponible ? 'propre' : 'sale'}`}>
                {item.disponible ? 'Disponible' : 'Indisponible'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
