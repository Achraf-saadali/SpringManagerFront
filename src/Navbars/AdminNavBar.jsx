import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function AdminNavBar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="brand">Invoice Manager</div>
      <nav className="nav-list">
        <Link to="/dashboard" className="nav-item">Dashboard</Link>
        <Link to="/invoices" className="nav-item">Factures</Link>
        <Link to="/clients" className="nav-item">Clients</Link>
        <Link to="/comptables" className="nav-item">Comptables</Link>
        <Link to="/products" className="nav-item">Produits</Link>
        </nav>
      <div className="sidebar-footer">
        <button onClick={logout} className="btn btn-secondary btn-sm">Déconnexion</button>
      </div>
    </aside>
  );
}

export default AdminNavBar;
