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
  const navLinkClass = ({ isActive }) => 
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
      isActive 
        ? "bg-primary text-primary-foreground" 
        : "text-muted-foreground hover:bg-muted hover:text-primary"
    }`;

  const navSectionTitleClass = "px-4 py-2 mt-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider";

  return (
    <Router>
      <div className="flex min-h-screen w-full bg-muted/40">
        {/* Sidebar Navigation */}
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-background sm:flex">
          <div className="flex h-16 items-center border-b px-6">
            <div className="flex flex-col">
              <h1 className="text-xl font-bold">Le Grand Hôtel</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Système SOA</p>
            </div>
          </div>

          <div className="flex-1 overflow-auto py-4">
            <nav className="grid items-start px-4 text-sm font-medium gap-1">
              <div className={navSectionTitleClass}>Général</div>
              <NavLink to="/" end className={navLinkClass}>
                <FiHome className="h-4 w-4" /> Tableau de bord
              </NavLink>

              <div className={navSectionTitleClass}>Hôtel</div>
              <NavLink to="/rooms" className={navLinkClass}>
                <FiKey className="h-4 w-4" /> Chambres
              </NavLink>
              <NavLink to="/clients" className={navLinkClass}>
                <FiUsers className="h-4 w-4" /> Clients
              </NavLink>
              <NavLink to="/reservations" className={navLinkClass}>
                <FiCalendar className="h-4 w-4" /> Réservations
              </NavLink>
              <NavLink to="/invoices" className={navLinkClass}>
                <FiFileText className="h-4 w-4" /> Factures
              </NavLink>

              <div className={navSectionTitleClass}>Inventaire</div>
              <NavLink to="/stock" className={navLinkClass}>
                <FiPackage className="h-4 w-4" /> Stock
              </NavLink>
              <NavLink to="/menage" className={navLinkClass}>
                <FiTool className="h-4 w-4" /> Ménage
              </NavLink>

              <div className={navSectionTitleClass}>Restaurant</div>
              <NavLink to="/menu" className={navLinkClass}>
                <FiCoffee className="h-4 w-4" /> Menu
              </NavLink>
              <NavLink to="/orders" className={navLinkClass}>
                <FiShoppingCart className="h-4 w-4" /> Commandes
              </NavLink>

              <div className={navSectionTitleClass}>Comptabilité</div>
              <NavLink to="/comptabilite" className={navLinkClass}>
                <FiPieChart className="h-4 w-4" /> Tableau de bord
              </NavLink>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex flex-col sm:gap-4 sm:pl-64 w-full">
          <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-8 md:gap-8">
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
      </div>
    </Router>
  );
}

export default App;
