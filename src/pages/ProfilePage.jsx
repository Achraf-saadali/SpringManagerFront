import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
// Removed external CRUD interfaces — profile page will only handle the user's profile

function ProfilePage({ role }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editProfile, setEditProfile] = useState(null);
  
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

  const startEdit = () => {
    setEditProfile({
      userName: profile.userName || '',
      userEmail: profile.userEmail || '',
      clientCode: profile.clientCode || '',
      comptableCode: profile.comptableCode || '',
    });
    setEditMode(true);
  };

  const cancelEdit = () => {
    setEditMode(false);
    setEditProfile(null);
    setError(null);
  };

  const handleChange = (field, value) => {
    setEditProfile(prev => ({ ...prev, [field]: value }));
  };

  const saveProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      const payload = { ...editProfile };
      const response = await backend_springboot_URL.put(`/${userRoles}/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
      setEditMode(false);
      setEditProfile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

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
          {!editMode && (
            <>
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

              <div style={{ marginTop: 16 }}>
                <button className="btn btn-primary" onClick={startEdit}>Modifier</button>
              </div>
            </>
          )}

          {editMode && editProfile && (
            <div>
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input
                  className="input"
                  value={editProfile.userName}
                  onChange={(e) => handleChange('userName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email (lecture seule)</label>
                <input
                  className="input"
                  value={editProfile.userEmail}
                  disabled
                />
              </div>

              {code && (
                <div className="form-group">
                  <label className="form-label">{code} (lecture seule)</label>
                  <input
                    className="input mono"
                    value={userRoles === 'client' ? editProfile.clientCode : editProfile.comptableCode}
                    disabled
                  />
                </div>
              )}

              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" onClick={saveProfile}>Enregistrer</button>
                <button className="btn btn-secondary" onClick={cancelEdit}>Annuler</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* External create/delete interfaces removed — profile page only manages the user's profile */}
    </div>
  );
}

export default ProfilePage;
