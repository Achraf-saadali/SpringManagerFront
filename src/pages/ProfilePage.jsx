import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function ProfilePage({ role }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const userRoles = role?.toLowerCase() || 'client';
  const code = userRoles === 'client' ? 'Code Client' : userRoles === 'comptable' ? 'Code Comptable' : '';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get(`/${userRoles}/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement du profil');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userRoles]);

  if (loading) {
    return (
      <div className="card">
        <div className="loading-text">
          <span className="loading-spinner"></span>
          Chargement du profil...
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="page-header">
        <h1 className="page-title">Mon Profil</h1>
        <p className="page-subtitle">Vos informations personnelles</p>
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      {profile && (
        <div>
          <div className="form-group">
            <label className="form-label">Nom</label>
            <div className="input" style={{ background: '#f5f5f5' }}>
              {profile.userName}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="input" style={{ background: '#f5f5f5' }}>
              {profile.userEmail}
            </div>
          </div>

          {code && (
            <div className="form-group">
              <label className="form-label">{code}</label>
              <div className="input mono" style={{ background: '#f5f5f5' }}>
                {profile[userRoles === 'client' ? 'clientCode' : 'comptableCode']}
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Rôle</label>
            <div className="input" style={{ background: '#f5f5f5' }}>
              <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>
                {userRoles}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;
