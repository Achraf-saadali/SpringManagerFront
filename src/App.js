import Authenticate from './Authenticate.jsx';
import './blackwhite.css';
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
// CrudInterface removed from App-level routes; pages handle their own creation flows
import SendResetLink from './pages/SendLink.jsx';
import InvoiceClientPage from './pages/InvoiceClientPage.jsx';
import InvoiceComptablePage from './pages/InvoiceComptablePage.jsx';
import ResetPassword from './pages/ForgotPassword.jsx';

function App() {
  const r = localStorage.getItem("role");
  const role = (r || '').toUpperCase();

  const isAdmin = role === 'ADMIN';
  const isComptable = role === 'COMPTABLE';
  const isClient = role === 'CLIENT';

  console.log("the role in app ", r);

  return (
    <Routes>
      <Route path="/" element={<Authenticate />} />

      {/* Public for all roles */}
      <Route path="/products" element={<MainLayout><ProductsPage /></MainLayout>} />
    {!isAdmin && (  <Route path="/my-invoices/client" element={<MainLayout><InvoiceClientPage /></MainLayout>} />
   )}   <Route path="/profile" element={<MainLayout><ProfilePage role={r} /></MainLayout>} />
      <Route path="/pay" element={<MainLayout><PayInvoicesPage role={r} /></MainLayout>} />
       {!isAdmin && (  <Route path="/my-invoices/comptable" element={<MainLayout><InvoiceComptablePage /></MainLayout>} />
   )} 

      {/* Restricted routes */}
      {!isClient && (
        <>
          <Route path="/invoices" element={<MainLayout><InvoicesPage /></MainLayout>} />
          <Route path="/add-client" element={<MainLayout><AddClientPage /></MainLayout>} />
          <Route path="/clients" element={<MainLayout><ClientsPage /></MainLayout>} />
        </>
      )}

      {isAdmin && (
        <>
          <Route path="/add-comptable" element={<MainLayout><AddComptablePage /></MainLayout>} />
          <Route path="/comptables" element={<MainLayout><ComptablesPage /></MainLayout>} />
        </>
      )}

      {(isComptable || isAdmin) && (
        <Route path="/create-invoice" element={<MainLayout><CreateInvoicePage role={r} /></MainLayout>} />
      )}

      {/* Other routes available to all roles */}
      <Route path="/dashboard" element={<Dashboard /> } />
      <Route path='/send-link' element={<SendResetLink />} />
      <Route path='/reset-password' element={<ResetPassword/>}/>

    </Routes>
  );
}

export default App;
