import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get('/clients', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setClients(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des clients');
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  if (loading) {
    return (
      <div className="card">
        <div className="loading-text">
          <span className="loading-spinner"></span>
          Chargement des clients...
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div className="page-header">
        <h1 className="page-title">Clients</h1>
        <p className="page-subtitle">{clients.length} client(s)</p>
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      {!error && clients.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3 className="empty-state-title">Aucun client</h3>
          <p className="empty-state-text">Commencez par ajouter un client.</p>
        </div>
      )}

      {clients.length > 0 && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Email</th>
                <th>Code</th>
                <th>Téléphone</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td>{client.id}</td>
                  <td style={{ fontWeight: 500 }}>{client.name}</td>
                  <td>{client.email}</td>
                  <td><span className="mono">{client.code}</span></td>
                  <td>{client.phone || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ClientsPage;
