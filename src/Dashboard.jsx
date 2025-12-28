import React, { useEffect, useState } from 'react';
import AdminNavBar from './Navbars/AdminNavBar';
import ClientNavBar from './Navbars/ClientNavBar';
import ComptableNavBar from './Navbars/ComptableNavBar';
import { Link } from 'react-router-dom';
import ProfilePage from './pages/ProfilePage';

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

        <div style={{ padding: 8 }}>
          {/* Show ProfilePage inline so users see their profile from Dashboard without navigating to /profile */}
          <ProfilePage role={role} />
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
