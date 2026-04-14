import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { FiHome, FiKey, FiUsers, FiCalendar, FiFileText, FiPackage, FiTool, FiCoffee, FiShoppingCart, FiPieChart } from 'react-icons/fi';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Clients from './pages/Clients';
import Reservations from './pages/Reservations';
import Invoices from './pages/Invoices';
import Stock from './pages/Stock';
import Menage from './pages/Menage';
import Menu from './pages/Menu';
import Orders from './pages/Orders';
import Comptabilite from './pages/Comptabilite';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-layout">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <h1>Le Grand Hôtel</h1>
            <p>Système SOA</p>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section">
              <div className="nav-section-title">Général</div>
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiHome /></span> Tableau de bord
              </NavLink>
            </div>

            <div className="nav-section">
              <div className="nav-section-title">🏨 Hôtel</div>
              <NavLink to="/rooms" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiKey /></span> Chambres
              </NavLink>
              <NavLink to="/clients" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiUsers /></span> Clients
              </NavLink>
              <NavLink to="/reservations" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiCalendar /></span> Réservations
              </NavLink>
              <NavLink to="/invoices" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiFileText /></span> Factures
              </NavLink>
            </div>

            <div className="nav-section">
              <div className="nav-section-title">📦 Inventaire</div>
              <NavLink to="/stock" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiPackage /></span> Stock
              </NavLink>
              <NavLink to="/menage" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiTool /></span> Ménage
              </NavLink>
            </div>

            <div className="nav-section">
              <div className="nav-section-title">🍽️ Restaurant</div>
              <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiCoffee /></span> Menu
              </NavLink>
              <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiShoppingCart /></span> Commandes
              </NavLink>
            </div>

            <div className="nav-section">
              <div className="nav-section-title">📊 Comptabilité</div>
              <NavLink to="/comptabilite" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon"><FiPieChart /></span> Tableau de bord
              </NavLink>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/stock" element={<Stock />} />
            <Route path="/menage" element={<Menage />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/comptabilite" element={<Comptabilite />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
