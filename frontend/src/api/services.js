import axios from 'axios';

const hotelAPI = axios.create({ baseURL: 'http://localhost:8001' });
const inventaireAPI = axios.create({ baseURL: 'http://localhost:8002' });
const restaurantAPI = axios.create({ baseURL: 'http://localhost:8003' });

// ──────────────── Service Hôtel ────────────────

export const hotelService = {
  // Chambres
  getRooms: () => hotelAPI.get('/rooms'),
  getAvailableRooms: (categorie) => hotelAPI.get('/rooms/available', { params: { categorie } }),
  getRoom: (id) => hotelAPI.get(`/rooms/${id}`),
  updateRoomStatus: (id, statut) => hotelAPI.put(`/rooms/${id}/status`, { statut }),

  // Clients
  getClients: () => hotelAPI.get('/clients'),
  getClient: (id) => hotelAPI.get(`/clients/${id}`),
  createClient: (data) => hotelAPI.post('/clients', data),

  // Réservations
  getReservations: (statut) => hotelAPI.get('/reservations', { params: { statut } }),
  getReservation: (id) => hotelAPI.get(`/reservations/${id}`),
  createReservation: (data) => hotelAPI.post('/reservations', data),
  checkin: (id) => hotelAPI.put(`/reservations/${id}/checkin`),
  checkout: (id) => hotelAPI.put(`/reservations/${id}/checkout`),

  // Factures
  getInvoices: () => hotelAPI.get('/invoices'),
  getInvoice: (id) => hotelAPI.get(`/invoices/${id}`),
  payInvoice: (id) => hotelAPI.put(`/invoices/${id}/pay`),
  getDailyReport: (date) => hotelAPI.get('/invoices/daily', { params: { date } }),

  // Dashboard
  getDashboard: () => hotelAPI.get('/dashboard'),
};

// ──────────────── Service Inventaire ────────────────

export const inventaireService = {
  getStock: () => inventaireAPI.get('/stock'),
  updateStock: (id, data) => inventaireAPI.put(`/stock/${id}`, data),
  consumeStock: (chambreId) => inventaireAPI.post('/stock/consume', { chambre_id: chambreId }),
  checkAvailability: () => inventaireAPI.get('/stock/check/availability'),
  getStockDashboard: () => inventaireAPI.get('/stock/dashboard'),

  getMenages: (statut) => inventaireAPI.get('/menage', { params: { statut } }),
  getPendingMenages: () => inventaireAPI.get('/menage/pending'),
  startMenage: (data) => inventaireAPI.post('/menage', data),
  completeMenage: (id) => inventaireAPI.put(`/menage/${id}/complete`),
  getMenageHistory: (chambreId) => inventaireAPI.get('/menage/history', { params: { chambre_id: chambreId } }),
};

// ──────────────── Service Restaurant ────────────────

export const restaurantService = {
  getMenu: (categorieId) => restaurantAPI.get('/menu', { params: { categorie_id: categorieId } }),
  getCategories: () => restaurantAPI.get('/menu/categories'),
  createMenuItem: (data) => restaurantAPI.post('/menu/items', data),
  toggleAvailability: (id) => restaurantAPI.put(`/menu/items/${id}/toggle`),
  getPricing: () => restaurantAPI.get('/menu/pricing'),

  getOrders: (statut) => restaurantAPI.get('/orders', { params: { statut } }),
  getOrder: (id) => restaurantAPI.get(`/orders/${id}`),
  createOrder: (data) => restaurantAPI.post('/orders', data),
  updateOrderStatus: (id, statut) => restaurantAPI.put(`/orders/${id}/status`, null, { params: { statut } }),
  transferToRoom: (id, factureId) => restaurantAPI.put(`/orders/${id}/transfer`, { facture_id: factureId }),
  payOrderDirect: (id) => restaurantAPI.put(`/orders/${id}/pay`),
  getDailyOrders: () => restaurantAPI.get('/orders/daily'),
};
