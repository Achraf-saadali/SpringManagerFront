import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function ComptableNavBar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="brand">Invoice Manager</div>
      <nav className="nav-list">
        <Link to="/create-invoice" className="nav-item nav-primary">Créer Facture</Link>
        <Link to="/invoices" className="nav-item">Factures</Link>
        <Link to="/clients" className="nav-item">Clients</Link>
         <Link to="/my-invoices/comptable" className="nav-item">Mes Factures</Link>
        <Link to="/products" className="nav-item">Produits</Link>
        </nav>
      <div className="sidebar-footer">
        <button onClick={logout} className="btn btn-secondary btn-sm">Déconnexion</button>
      </div>
    </aside>
  );
}

export default ComptableNavBar;
