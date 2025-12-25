import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function AdminNavBar() {
  const navigate = useNavigate();
  
  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">Invoice Manager</div>
      <div className="navbar-links">
        <Link to="/products" className="btn btn-ghost btn-sm">Produits</Link>
        <Link to="/invoices" className="btn btn-ghost btn-sm">Factures</Link>
        <Link to="/clients" className="btn btn-ghost btn-sm">Clients</Link>
        <Link to="/comptables" className="btn btn-ghost btn-sm">Comptables</Link>
        <Link to="/add-client" className="btn btn-secondary btn-sm">+ Client</Link>
        <Link to="/add-comptable" className="btn btn-secondary btn-sm">+ Comptable</Link>
        <button onClick={logout} className="btn btn-ghost btn-sm">Déconnexion</button>
      </div>
    </nav>
  );
}

export default AdminNavBar;
