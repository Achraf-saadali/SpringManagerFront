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
      {renderNav()}
      <main className="page-container">
        {children}
      </main>
    </div>
  );
}

export default MainLayout;
