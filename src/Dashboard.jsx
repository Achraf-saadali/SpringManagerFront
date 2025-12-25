import React, { useEffect, useState } from 'react';
import AdminNavBar from './Navbars/AdminNavBar';
import ClientNavBar from './Navbars/ClientNavBar';
import ComptableNavBar from './Navbars/ComptableNavBar';
import { Link } from 'react-router-dom';

function Dashboard() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    const r = localStorage.getItem('role') || null;
    setRole(r);
  }, []);

  const renderNav = () => {
    if (!role) return null;
    switch (role.toUpperCase()) {
      case 'ADMIN': return <AdminNavBar />;
      case 'CLIENT': return <ClientNavBar />;
      case 'COMPTABLE': return <ComptableNavBar />;
      default: return <AdminNavBar />;
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  return (
    <div className="app-container">
      {renderNav()}
      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">{getGreeting()}</h1>
          <p className="page-subtitle">
            Connecté en tant que <span className="mono">{role}</span>
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {role?.toUpperCase() === 'ADMIN' && (
            <>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Factures</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Gérer toutes les factures du système
                </p>
                <Link to="/invoices" className="btn btn-secondary btn-sm">Voir les factures</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Clients</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Gérer les comptes clients
                </p>
                <Link to="/clients" className="btn btn-secondary btn-sm">Voir les clients</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Comptables</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Gérer les comptes comptables
                </p>
                <Link to="/comptables" className="btn btn-secondary btn-sm">Voir les comptables</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Produits</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Gérer le catalogue produits
                </p>
                <Link to="/products" className="btn btn-secondary btn-sm">Voir les produits</Link>
              </div>
            </>
          )}

          {role?.toUpperCase() === 'CLIENT' && (
            <>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Mes Factures</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Consulter vos factures
                </p>
                <Link to="/my-invoices" className="btn btn-secondary btn-sm">Voir mes factures</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Paiements</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Payer vos factures en attente
                </p>
                <Link to="/pay" className="btn btn-primary btn-sm">Payer</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Mon Profil</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Gérer vos informations
                </p>
                <Link to="/profile" className="btn btn-secondary btn-sm">Voir le profil</Link>
              </div>
            </>
          )}

          {role?.toUpperCase() === 'COMPTABLE' && (
            <>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Créer Facture</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Créer une nouvelle facture
                </p>
                <Link to="/create-invoice" className="btn btn-primary btn-sm">Nouvelle facture</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Factures</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Consulter les factures
                </p>
                <Link to="/invoices" className="btn btn-secondary btn-sm">Voir les factures</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Clients</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Gérer les clients
                </p>
                <Link to="/clients" className="btn btn-secondary btn-sm">Voir les clients</Link>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Produits</h3>
                <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
                  Consulter le catalogue
                </p>
                <Link to="/products" className="btn btn-secondary btn-sm">Voir les produits</Link>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
