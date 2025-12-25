import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { backend_springboot_URL } from '../uri/uris.jsx';

function CreateInvoicePage({ role }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    clientId: '', 
    date: new Date().toISOString().split('T')[0], 
    amount: '', 
    items: [] 
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const userRoles = role?.toLowerCase() || 'comptable';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await backend_springboot_URL.post(`/${userRoles}/invoices`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/invoices');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création de la facture');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="page-header">
        <h1 className="page-title">Créer une Facture</h1>
        <p className="page-subtitle">Nouvelle facture client</p>
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Client ID</label>
            <input
              type="text"
              name="clientId"
              className="input"
              placeholder="ID du client"
              value={formData.clientId}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              name="date"
              className="input"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Montant (€)</label>
          <input
            type="number"
            name="amount"
            className="input"
            placeholder="0.00"
            value={formData.amount}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/invoices')}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Création...
              </>
            ) : (
              'Créer la facture'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateInvoicePage;
