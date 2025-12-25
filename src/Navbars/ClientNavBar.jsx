import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function ClientNavBar() {
  const navigate = useNavigate();
  
  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">Invoice Manager</div>
      <div className="navbar-links">
        <Link to="/my-invoices" className="btn btn-ghost btn-sm">Mes Factures</Link>
        <Link to="/profile" className="btn btn-ghost btn-sm">Mon Profil</Link>
        <Link to="/pay" className="btn btn-primary btn-sm">Payer</Link>
        <button onClick={logout} className="btn btn-ghost btn-sm">Déconnexion</button>
      </div>
    </nav>
  );
}

export default ClientNavBar;
