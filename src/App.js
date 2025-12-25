import Authenticate from './Authenticate.jsx';
import './App.css';
import { Routes, Route } from "react-router-dom";
import MainLayout from './layouts/MainLayout';
import ProductsPage from './pages/ProductsPage';
import InvoicesPage from './pages/InvoicesPage';
import ClientsPage from './pages/ClientsPage';
import ComptablesPage from './pages/ComptablesPage';
import AddClientPage from './pages/AddClientPage';
import AddComptablePage from './pages/AddComptablePage';
import MyInvoicesPage from './pages/MyInvoicesPage';
import ProfilePage from './pages/ProfilePage';
import PayInvoicesPage from './pages/PayInvoicesPage';
import CreateInvoicePage from './pages/CreateInvoicePage';
import Dashboard from './Dashboard.jsx';
import CrudInterface from './CreateInterface.jsx';
import SendResetLink from './pages/SendLink.jsx';

function App() {
  const r = localStorage.getItem("role");
  console.log("the role in app ",r);
  return (
    <Routes>
      <Route path="/" element={<Authenticate />} />
      <Route path="/products" element={<MainLayout><ProductsPage /></MainLayout>} />
      <Route path="/invoices" element={<MainLayout><InvoicesPage /></MainLayout>} />
      <Route path="/clients" element={<MainLayout><ClientsPage /></MainLayout>} />
            <Route path="/add-client"  element={<MainLayout> <CrudInterface roleTocreate={'CLIENT'} /></MainLayout>} />
              <Route path="/add-comptable"  element={<MainLayout> <CrudInterface roleTocreate={'COMPTABLE'} /></MainLayout>} />
      <Route path="/comptables" element={<MainLayout><ComptablesPage /></MainLayout>} />
      <Route path="/add-client" element={<MainLayout><AddClientPage /></MainLayout>} />
      <Route path="/add-comptable" element={<MainLayout><AddComptablePage /></MainLayout>} />
      <Route path="/my-invoices" element={<MainLayout><MyInvoicesPage role={r} /></MainLayout>} />
      <Route path="/profile" element={<MainLayout><ProfilePage role={r} /></MainLayout>} />
      <Route path="/pay" element={<MainLayout><PayInvoicesPage role={r} /></MainLayout>} />
      <Route path="/create-invoice" element={<MainLayout><CreateInvoicePage role={r} /></MainLayout>} />
        <Route path="/dashboard" element={<Dashboard /> } />
        <Route path='/send-link' element={<SendResetLink />} />
   
    </Routes>

  );
}

export default App;
