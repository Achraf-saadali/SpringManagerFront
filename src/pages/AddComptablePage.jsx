import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { backend_springboot_URL } from '../uri/uris.jsx';

function AddComptablePage() {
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
      await backend_springboot_URL.post('/comptables', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/comptables');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'ajout du comptable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      <h1>Ajouter un Comptable</h1>
      {error && <div className="error-box"><p>{error}</p></div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Nom</label>
          <input
            type="text"
            name="name"
            className="input"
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
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Code Comptable</label>
          <input
            type="text"
            name="code"
            className="input"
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
            value={formData.phone}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Adresse</label>
          <input
            type="text"
            name="address"
            className="input"
            value={formData.address}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Ajout en cours...' : 'Ajouter'}
        </button>
      </form>
    </div>
  );
}

export default AddComptablePage;
