import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function ComptablesPage() {
  const [comptables, setComptables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchComptables = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get('/comptables', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setComptables(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des comptables');
      } finally {
        setLoading(false);
      }
    };
    fetchComptables();
  }, []);

  return (
    <div className="card" style={{ padding: 24 }}>
      <h1>Comptables</h1>
      {loading && <p style={{ color: '#6b6b6b' }}>Chargement...</p>}
      {error && <div className="error-box"><p>{error}</p></div>}
      {!loading && comptables.length === 0 && (
        <p style={{ color: '#6b6b6b' }}>Aucun comptable trouvé.</p>
      )}
      {comptables.length > 0 && (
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
            {comptables.map((comptable) => (
              <tr key={comptable.id}>
                <td>{comptable.id}</td>
                <td>{comptable.name}</td>
                <td>{comptable.email}</td>
                <td>{comptable.code}</td>
                <td>{comptable.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ComptablesPage;
