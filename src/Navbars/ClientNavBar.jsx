import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function ClientNavBar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="brand">Invoice Manager</div>
      <nav className="nav-list">
        <Link to="/my-invoices/client" className="nav-item">Mes Factures</Link>
        <Link to="/profile" className="nav-item">Profile</Link>
         <Link to="/products" className="nav-item">Produits</Link>
        
      </nav>
      <div className="sidebar-footer">
        <button onClick={logout} className="btn btn-secondary btn-sm">Déconnexion</button>
      </div>
    </aside>
  );
}

export default ClientNavBar;
