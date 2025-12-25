import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function MyInvoicesPage({ role }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userRoles = role.toLowerCase();

  useEffect(() => {
    const fetchMyInvoices = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get(`/${userRoles}/invoices`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInvoices(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des factures');
      } finally {
        setLoading(false);
      }
    };
    fetchMyInvoices();
  }, [userRoles]);

  return (
    <div className="card" style={{ padding: 24 }}>
      <h1>Mes Factures</h1>
      {loading && <p style={{ color: '#6b6b6b' }}>Chargement...</p>}
      {error && <div className="error-box"><p>{error}</p></div>}
      {!loading && invoices.length === 0 && (
        <p style={{ color: '#6b6b6b' }}>Aucune facture trouvée.</p>
      )}
      {invoices.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Montant</th>
              <th>Date</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>{invoice.number}</td>
                <td>{invoice.amount}</td>
                <td>{invoice.date}</td>
                <td>{invoice.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default MyInvoicesPage;
