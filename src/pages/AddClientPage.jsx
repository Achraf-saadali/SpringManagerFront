import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { backend_springboot_URL } from '../uri/uris.jsx';

function AddClientPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', code: '', phone: '', address: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await backend_springboot_URL.post('/clients', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/clients');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'ajout du client');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="page-header">
        <h1 className="page-title">Ajouter un Client</h1>
        <p className="page-subtitle">Créer un nouveau compte client</p>
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nom</label>
            <input
              type="text"
              name="name"
              className="input"
              placeholder="Nom complet"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="input"
              placeholder="email@exemple.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Code Client</label>
            <input
              type="text"
              name="code"
              className="input"
              placeholder="CL-XXXXX"
              value={formData.code}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Téléphone</label>
            <input
              type="tel"
              name="phone"
              className="input"
              placeholder="+33 1 23 45 67 89"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Adresse</label>
          <input
            type="text"
            name="address"
            className="input"
            placeholder="Adresse complète"
            value={formData.address}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/clients')}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Ajout...
              </>
            ) : (
              'Ajouter'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddClientPage;
