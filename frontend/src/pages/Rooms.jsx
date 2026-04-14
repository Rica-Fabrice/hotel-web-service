import { useState, useEffect } from 'react';
import { hotelService } from '../api/services';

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

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Chambres</h2>
        <p>Gestion des 10 chambres de l'hôtel — 3 catégories</p>
      </div>

      <div className="tabs">
        {categories.map(cat => (
          <button
            key={cat}
            className={`tab ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all' ? 'Toutes' : cat.charAt(0).toUpperCase() + cat.slice(1)} ({cat === 'all' ? rooms.length : rooms.filter(r => r.statut === cat).length})
          </button>
        ))}
      </div>

      <div className="room-grid">
        {filtered.map(room => (
          <div key={room.id} className={`room-card ${room.categorie.replace(' ', '-')}`}>
            <div>
              <div className="room-number">#{room.numero}</div>
              <div className="room-category">{room.categorie}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>{room.description}</div>
            </div>
            <div className="room-price">
              {room.tarif}€ <span>/nuit</span>
            </div>
            <div className="room-footer">
              <span className={`badge ${room.statut.replace('é', 'e')}`}>{room.statut}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
