import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminNavBar from '../Navbars/AdminNavBar';
import ClientNavBar from '../Navbars/ClientNavBar';
import ComptableNavBar from '../Navbars/ComptableNavBar';

function MainLayout({ children }) {
  const [role, setRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const r = localStorage.getItem('role');
    if (!token) {
      navigate('/');
    } else {
      setRole(r);
    }
  }, [navigate]);

  const renderNav = () => {
    if (!role) return null;
    switch (role.toUpperCase()) {
      case 'ADMIN': return <AdminNavBar />;
      case 'CLIENT': return <ClientNavBar />;
      case 'COMPTABLE': return <ComptableNavBar />;
      default: return <AdminNavBar />;
    }
  };
  return (
    <div className="app-container">
      <div className="layout-grid">
        {renderNav()}
        <div>
          <div className="topbar">
            <div className="page-title">Invoice Manager</div>
            <div className="muted">{role ? `Logged as ${role}` : ''}</div>
          </div>
          <main className="page-container">
            <div className="card">
              {children}
            </div>
          </main>
        </div>
      </div>
      <div className="footer">© {new Date().getFullYear()} Invoice Manager — All rights reserved.</div>
    </div>
  );
}

export default MainLayout;
